"""Enrich published opens against BB with full feature cuts, without new requests."""

from src.post_session.aggregate_report import report_view
from src.study.flops import comparison_groups
from src.study.matchup_replay import InvalidReport, verified_side
from src.study.matchups import flop_key, saved


def _open_size(line):
    (price,) = [a for a in line["line"].split("-") if a.startswith("R")]
    return float(price[1:])


def _check_public(result, lines):
    known = set()
    for line in lines.values():
        keys = [flop_key(line, i) for i in (0, 1)]
        if not any(k in result for k in keys):
            continue
        for i, role in enumerate(("oop", "ip")):
            key = keys[i]
            if key not in result or result[key]["size"] != _open_size(line):
                raise InvalidReport("missing side or different open price")
            expected = {k: line[role][k] for k in ("url", "groups")}
            if saved(result, line, i) != expected or key in known:
                raise InvalidReport("flop comparison differs from published report")
            known.add(key)
    if result.keys() != known:
        raise InvalidReport("unpublished flop comparison")


def flop_comparisons(matches, previous, sources):
    """Ignore private work ahead of publication. One missing side leaves the pair out."""
    lines = {}
    for m in matches:
        if m["pot"] != "SRP" or m["defender"] != "BB" or m["opener"] == "SB":
            continue
        if not all("groups" in m[role] for role in ("oop", "ip")):
            continue
        key = (m["depth"], m["opener"])
        if key in lines:
            raise InvalidReport("ambiguous open price")
        lines[key] = m
    result = dict(previous)
    _check_public(result, lines)
    records = {}
    for line, checked, read in sources:
        key = (line["depth"], line["opener"])
        m = lines.get(key)
        if m is None or line != {k: v for k, v in m.items() if k not in ("oop", "ip")}:
            continue
        if type(checked) is not int or checked not in (0, 1):
            raise InvalidReport("invalid side")
        side = m["ip" if checked else "oop"]
        proof = read()
        if verified_side(line, checked, proof) != side:
            raise InvalidReport("different aggregate for the same spot")
        data = report_view(
            proof["response"], "", None, None, {}, None, None, True, 0, 1755
        )
        size = _open_size(line)
        groups = comparison_groups(
            data["rows"], side["actor"], line["potBb"], line["depth"] - size
        )
        pair = records.setdefault(key, {})
        entry = dict(size=size, url=side["url"], tree=line["gametype"], groups=groups)
        name = flop_key(line, checked)
        if name in pair or name in result and result[name] != entry:
            raise InvalidReport("duplicate or changed flop comparison")
        pair[name] = entry
        if len(pair) == 2:
            result.update(pair)
    _check_public(result, lines)
    return result
