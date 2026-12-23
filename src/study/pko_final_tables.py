"""Native replies to previously published eight-handed knockout FT openings."""

from math import isfinite

from src.study.cold_actions import _bb_option
from src.study.expand_tables import native_tables
from src.study.field_tables import TREES
from src.study.final_tables import FinalQueue, Match, _supported

TREE = next(tree for tree, mode in TREES.items() if mode == "PKO")


def published_final_ids(released, *, pko):
    """Keep one public owner while validating each tournament's proofs separately."""
    ids = set()
    for key, node in released.items():
        knockout = node["gametype"] == TREE
        if knockout != (node["mode"] == "PKO"):
            raise ValueError(f"Conflicting FT tournament at {key}")
        if knockout == pko:
            ids.add(key)
    return ids


def pko_matches(catalogue):
    """Use the knockout catalogue directly. Regular pressure is not PKO evidence."""
    targets, shapes = [], []
    for group in catalogue:
        if group["gametype"] != TREE:
            continue
        for row in group["solutions"]:
            stacks = tuple(row["stacks"])
            if (
                group["stage"] != "FT"
                or len(stacks) != 8
                or any(not isfinite(s) or s <= 0 for s in stacks)
            ):
                raise ValueError(f"Invalid PKO final table {row['id']}")
            targets.append(("1000", "PKO", 8, stacks))
            shapes.append(row["shape"])
    return [
        Match(t, None, shape)
        for t, shape in zip(native_tables(catalogue, targets), shapes, strict=True)
    ]


class PkoQueue(FinalQueue):
    """Anchor every newly requested decision to a complete published opening."""

    def __init__(self, matches, base, *, published):
        super().__init__([m.icm for m in matches], base, published=published)
        previous = None
        for root in self.schedule():
            # Two original tables live in knockouts.json, the rest in field-tables.
            t, task = root.table, root.task
            if (
                root.status != "existing"
                or root.id not in (f"f{t.id}-{task.actor}", f"k{t.id}-{task.actor}")
                or task.parent != (None if task.actor == "UTG" else previous)
            ):
                raise ValueError(f"Wrong or incomplete PKO opening at {root.id}")
            previous = root.id

    def _returns(self, blind, *, explicit=True):
        for reply in super()._returns(blind, explicit=explicit):
            yield reply
            if (
                not explicit
                or blind.task.actor != "BB"
                or _bb_option(blind.task.actor, blind.task.line)
            ):
                continue
            # A non-all-in 4bet can lead back to the opener once more.
            # Preserve the solver's numeric effective cap, even for a bigger BB.
            for fourth in self._reraise(blind, reply, reply.task.actor):
                yield fourth
                yield from self._reraise(reply, fourth, reply.task.actor, jam_only=True)

    def _reraise(self, previous, raiser, opener, *, jam_only=False):
        node = self.nodes.get(raiser.id)
        if not node or len(node["hands"]) != sum(bool(w) for w in node["mass"]):
            return
        line = raiser.task.line
        prices = [code for code in line.split("-") if code.startswith("R")]
        for action in _supported(node):
            if jam_only and not action["jam"]:
                continue
            code = action["code"]
            name = "-".join([opener, "BB", *prices, code])
            yield self._slot(
                raiser.table, name, f"{line}-{code}", raiser, via=previous.id
            )

    def resolve(self, task, raw, *, replay=False):
        # Some solver versions echo tournament metadata. The exact tree,
        # stacks, prior investment and per-seat bounties are checked in all cases.
        game = raw and raw.get("game")
        if game and (
            game.get("tournament_players", 1000) != 1000
            or game.get("players_remaining", 8) != 8
            or game.get("game_mode_id", task.priority[0]) != task.priority[0]
        ):
            raise ValueError(f"Wrong PKO tournament at {task.id}")
        return super().resolve(task, raw, replay=replay)
