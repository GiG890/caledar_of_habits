import json
import os

HABITS_FILE = "habits.json"

DEFAULT_HABITS = []

def load_habits():
    
    if os.path.exists(HABITS_FILE):
        with open(HABITS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    else:
        save_habits(DEFAULT_HABITS.copy())
        return DEFAULT_HABITS.copy()


def save_habits(habits_list):
    
    with open(HABITS_FILE, "w", encoding="utf-8") as f:
        json.dump(habits_list, f, ensure_ascii=False, indent=2)


def get_next_id(habits_list):
    
    if not habits_list:
        return 1
    return max(h["id"] for h in habits_list) + 1

class HabitStorage:
    
    
    def __init__(self, filename=HABITS_FILE):
        self.filename = filename
        self._habits = self._load()
    
    def _load(self):
        
        if os.path.exists(self.filename):
            with open(self.filename, "r", encoding="utf-8") as f:
                return json.load(f)
        return DEFAULT_HABITS.copy()
    
    def _save(self):
        
        with open(self.filename, "w", encoding="utf-8") as f:
            json.dump(self._habits, f, ensure_ascii=False, indent=2)
    
    def get_all(self):
        
        return self._habits
    
    def get_by_id(self, habit_id):
        
        return next((h for h in self._habits if h["id"] == habit_id), None)
    
    def add(self, habit_data):
        
        new_id = get_next_id(self._habits)
        new_habit = {
            "id": new_id,
            "name": habit_data.get("name"),
            "description": habit_data.get("description", ""),
            "start_date": habit_data.get("start_date")
        }
        self._habits.append(new_habit)
        self._save()
        return new_habit
    
    def delete(self, habit_id):
        
        habit = self.get_by_id(habit_id)
        if habit:
            self._habits = [h for h in self._habits if h["id"] != habit_id]
            self._save()
            return True
        return False
    
    def update(self, habit_id, updates):
        
        habit = self.get_by_id(habit_id)
        if not habit:
            return None
        
        if "name" in updates:
            habit["name"] = updates["name"]
        if "description" in updates:
            habit["description"] = updates["description"]
        if "start_date" in updates:
            habit["start_date"] = updates["start_date"]
        
        self._save()
        return habit
    
    def get_by_name_filter(self, search):
        if not search:
            return self._habits
        return [h for h in self._habits if search.lower() in h.get('name', '').lower()]