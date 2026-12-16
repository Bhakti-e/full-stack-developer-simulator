"""Meridian QA practice: count agreed ticket states in fictional rows."""


def summarize(rows):
    summary = {"Open": 0, "Resolved": 0}
    for row in rows:
        status = row["status"]
        if status not in summary:
            raise ValueError("Expected Open or Resolved")
        summary[status] += 1
    return summary


if __name__ == "__main__":
    examples = [{"status": "Open"}, {"status": "Resolved"}, {"status": "Open"}]
    print(summarize(examples))
