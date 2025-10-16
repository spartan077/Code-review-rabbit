import os
import sys
import random
import json

# Global variables (poor practice)
data = []
user_name = "admin"
PASSWORD = "12345"  # Security issue: hardcoded password

# Missing docstring
def calculate(a,b,c):
    # Poor naming and no type hints
    x = a+b*c  # Missing spaces around operators
    y=x/2
    return x,y

# Unused function
def unused_function():
    pass

class UserManager:
    # Missing __init__ method
    
    # No error handling
    def get_user(self, id):
        # SQL injection vulnerability
        query = "SELECT * FROM users WHERE id = " + str(id)
        # No actual database connection
        return query
    
    # Inconsistent naming (camelCase vs snake_case)
    def CreateUser(self, userName, passWord):
        # Mutable default argument
        def add_roles(user, roles=[]):
            roles.append("user")
            return roles
        
        # No validation
        user = {"name": userName, "pass": passWord}
        data.append(user)  # Using global variable
        return user
    
    # Method too long and complex
    def process_data(self, input):
        result = []
        for i in range(len(input)):  # Should use enumerate
            if input[i] > 0:
                if input[i] < 100:
                    if input[i] % 2 == 0:
                        result.append(input[i] * 2)
                    else:
                        result.append(input[i] * 3)
                else:
                    if input[i] % 2 == 0:
                        result.append(input[i] / 2)
                    else:
                        result.append(input[i] / 3)
        return result

# Bare except clause
def read_file(filename):
    try:
        f = open(filename, 'r')  # File not closed
        content = f.read()
        return content
    except:  # Too broad exception handling
        print("Error")  # Poor error message
        return None

# Function with side effects
def get_config():
    global data
    data = [1, 2, 3]
    return {"setting": "value"}

# Poor function design
def do_everything(a, b, c, d, e, f, g):  # Too many parameters
    print(a)
    print(b)
    x = a + b
    y = c * d
    z = e - f
    result = x + y + z + g
    data.append(result)  # Side effect
    return result

# Missing error handling and validation
def divide(x, y):
    return x / y  # No check for division by zero

# Inefficient code
def find_duplicates(lst):
    dups = []
    for i in range(len(lst)):
        for j in range(len(lst)):
            if i != j and lst[i] == lst[j]:
                if lst[i] not in dups:
                    dups.append(lst[i])
    return dups

# Magic numbers
def calculate_price(quantity):
    if quantity > 100:
        return quantity * 0.9 * 1.15  # What are these numbers?
    else:
        return quantity * 1.15

# No main guard
print("Starting application...")
user = UserManager()
result = calculate(5, 10, 2)
print(result)

# Unreachable code
def example():
    return True
    print("This will never execute")
    x = 5

# Memory inefficient
def load_all_data():
    big_list = [i for i in range(1000000)]  # Creates large list in memory
    return big_list

# Poor variable naming
def process(a1, a2):
    tmp = a1
    a1 = a2
    a2 = tmp
    return a1, a2

# Missing type hints and documentation
def complicated_logic(param1, param2, param3):
    if param1:
        if param2:
            if param3:
                return "A"
            else:
                return "B"
        else:
            return "C"
    else:
        return "D"

# Code duplication
def send_email_to_admin(message):
    recipient = "admin@example.com"
    subject = "Alert"
    body = message
    print(f"Sending to {recipient}: {subject} - {body}")

def send_email_to_user(message):
    recipient = "user@example.com"
    subject = "Alert"
    body = message
    print(f"Sending to {recipient}: {subject} - {body}")

# Empty except block
try:
    x = 1 / 0
except ZeroDivisionError:
    pass  # Silently failing

# Inefficient string concatenation
def build_string():
    result = ""
    for i in range(1000):
        result += str(i)  # Should use join
    return result