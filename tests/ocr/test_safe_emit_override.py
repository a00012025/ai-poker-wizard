"""Verify emitted hands against history, independent of model confidence drift."""
import pytest

from scripts import ocr_precision


@pytest.mark.integration
def test_safe_emission_matches_hand_history():
    ocr_precision._init_worker("data/pokercraft_corpus/ground_truth/ground_truth.jsonl")
    # Include ambiguous all-ins, reaction order and table-size mismatches.
    hands = ("5846884867", "5875362766", "5863067643", "5846884903",
             "5867249527", "5913202014", "5962883091")
    for hand in hands:
        record = ocr_precision._run_one(f"data/hand_images/img/TM{hand}.png")
        assert not record.get("error") and not record.get("skipped"), hand
        if hand == "5846884903":
            assert record["abstained_confidence"], hand
        elif hand == "5846884867":
            assert record["safe_emit_overridden"], hand
        if not record.get("parsed_none"):
            assert record["fields"]["hand_exact_sized"], hand
            assert record["fields"]["table_size"], hand
