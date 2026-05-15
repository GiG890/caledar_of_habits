import json
import os

ENTRIES_FILE = "entries.json"

def load_entries():
    if os.path.exists(ENTRIES_FILE):
        with open(ENTRIES_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return []  

def save_entries(entries):
    with open(ENTRIES_FILE, "w", encoding="utf-8") as f:
        json.dump(entries, f, ensure_ascii=False, indent=2)

def add_entry(habit_id, date):
    entries = load_entries()
    new_entry = {
        "id": len(entries) + 1,
        "habit_id": habit_id,
        "date": date
    }
    entries.append(new_entry)
    save_entries(entries)
    return new_entry

def delete_entry(habit_id, date):
    entries = load_entries()
    entries = [e for e in entries if not (e["habit_id"] == habit_id and e["date"] == date)]
    save_entries(entries)

def get_entries_by_habit(habit_id):
    entries = load_entries()
    return [e for e in entries if e["habit_id"] == habit_id]