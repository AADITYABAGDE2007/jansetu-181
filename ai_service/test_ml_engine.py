from ml_engine import detect_repeat_matches, cluster_grievances_dbscan, infer_root_cause_rule


def test_repeat_detection_and_dbscan():
    records = [
        {
            "id": "1",
            "description": "Water supply has not been available in our village for five days",
            "department": "Public Health Engineering",
            "district": "Sehore",
            "category": "Drinking Water Supply",
        },
        {
            "id": "2",
            "description": "There is no drinking water in our village for the last week",
            "department": "Public Health Engineering",
            "district": "Sehore",
            "category": "Drinking Water Supply",
        },
        {
            "id": "3",
            "description": "Water supply unavailable in village for six days",
            "department": "Public Health Engineering",
            "district": "Sehore",
            "category": "Drinking Water Supply",
        },
    ]
    matches = detect_repeat_matches(records)
    assert len(matches) >= 1
    assert matches[0]["similarity_score"] >= 0.60

    clusters = cluster_grievances_dbscan(records)
    assert len(clusters) >= 1


def test_rule_based_root_cause():
    rc = infer_root_cause_rule("Public Health Engineering", "Drinking Water Supply", 15)
    assert rc["category"] == "Infrastructure failure"
    assert rc["confidence"] == "High"
