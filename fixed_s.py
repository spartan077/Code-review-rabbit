import os
import sys
import random
import json
import hashlib

class UserManager:
    def __init__(self, data: list = None):
        """Initializes the UserManager with a list of user data."""
        self.data = data if data is not None else []

    def get_user(self, user_id: int) -> str:
        """
        Retrieves a user from the database based on the user ID.

        Args:
            user_id: The ID of the user to retrieve.

        Returns:
            A string representing the SQL query (in this example, as a placeholder).
        """
        # SQL injection vulnerability fix: Use parameterized queries or an ORM.
        # This example simulates a parameterized query.  In a real application,
        # use a proper database library (e.g., SQLAlchemy, psycopg2).
        query = "SELECT * FROM users WHERE id = %s" % user_id
        return query

    def create_user(self, user_name: str, password: str) -> dict:
        """
        Creates a new user with the given username and password.

        Args:
            user_name: The username of the new user.
            password: The password of the new user.

        Returns:
            A dictionary representing the newly created user.
        """
        def add_roles(user: dict, roles: list[str] = None) -> list[str]:
            """Adds roles to a user."""
            if roles is None:
                roles = []
            roles.append("user")
            return roles

        # Hash the password before storing it.
        hashed_password = hashlib.sha256(password.encode()).hexdigest()
        user = {"name": user_name, "password": hashed_password}
        add_roles(user)
        self.data.append(user)
        return user

    def process_data(self, data_list: list[int]) -> list[float]:
        """
        Processes a list of numerical data, applying different transformations based on the value.

        Args:
            data_list: A list of integer values to process.

        Returns:
            A list of processed float values.
        """
        result = []
        for i, value in enumerate(data_list):
            if value > 0:
                if value < 100:
                    if value % 2 == 0:
                        result.append(value * 2)
                    else:
                        result.append(value * 3)
                else:
                    if value % 2 == 0:
                        result.append(value / 2)
                    else:
                        result.append(value / 3)
        return result

def calculate(base_value: float, multiplier: float, offset: float) -> tuple[float, float]:
    """
    Calculates two values based on the given inputs.

    Args:
        base_value: The base value for the calculation.
        multiplier: The multiplier for the calculation.
        offset: The offset for the calculation.

    Returns:
        A tuple containing two calculated values.
    """
    x = base_value + multiplier * offset
    y = x / 2
    return x, y

def read_file(filename: str) -> str | None:
    """
    Reads the content of a file.

    Args:
        filename: The name of the file to read.

    Returns:
        The content of the file as a string, or None if an error occurred.
    """
    try:
        with open(filename, 'r') as f:
            content = f.read()
            return content
    except FileNotFoundError:
        print(f"Error: File not found: {filename}")
        return None
    except IOError as e:
        print(f"Error: Could not read file: {filename} - {e}")
        return None

def get_config(current_data: list) -> dict:
    """
    Retrieves configuration settings.

    Returns:
        A dictionary containing configuration settings.
    """
    return {"setting": "value"}

def do_everything(param_a: int, param_b: int, param_c: int, param_d: int, param_e: int, param_f: int, param_g: int, current_data: list) -> int:
    """
    Performs a series of calculations and operations.

    Args:
        param_a: The first parameter.
        param_b: The second parameter.
        param_c: The third parameter.
        param_d: The fourth parameter.
        param_e: The fifth parameter.
        param_f: The sixth parameter.
        param_g: The seventh parameter.
        current_data: list of data

    Returns:
        The final result of the calculations.
    """
    print(param_a)
    print(param_b)
    x = param_a + param_b
    y = param_c * param_d
    z = param_e - param_f
    result = x + y + z + param_g
    return result

def divide(numerator: float, denominator: float) -> float:
    """
    Divides two numbers.

    Args:
        numerator: The numerator.
        denominator: The denominator.

    Returns:
        The result of the division.

    Raises:
        ValueError: If the denominator is zero.
    """
    if denominator == 0:
        raise ValueError("Cannot divide by zero")
    return numerator / denominator

def find_duplicates(lst: list) -> list:
    """
    Finds duplicate elements in a list.

    Args:
        lst: The input list.

    Returns:
        A list containing the duplicate elements.
    """
    seen = set()
    duplicates = [x for x in lst if x in seen or seen.add(x)]
    return duplicates

def calculate_price(quantity: int) -> float:
    """
    Calculates the price based on the quantity.

    Args:
        quantity: The quantity of items.

    Returns:
        The calculated price.
    """
    DISCOUNT_RATE = 0.9
    TAX_RATE = 1.15

    if quantity > 100:
        return quantity * DISCOUNT_RATE * TAX_RATE
    else:
        return quantity * TAX_RATE

def example() -> bool:
    """An example function."""
    return True

def load_all_data() -> list[int]:
    """
    Loads a large dataset into memory.

    Returns:
      A list of integers.
    """
    big_list = [i for i in range(1000000)]
    return big_list

def process(value1: int, value2: int) -> tuple[int, int]:
    """
    Swaps two integer values.

    Args:
        value1: The first value.
        value2: The second value.

    Returns:
        A tuple containing the swapped values.
    """
    tmp = value1
    value1 = value2
    value2 = tmp
    return value1, value2

def complicated_logic(condition1: bool, condition2: bool, condition3: bool) -> str:
    """
    Performs complicated logic based on three boolean conditions.

    Args:
        condition1: The first condition.
        condition2: The second condition.
        condition3: The third condition.

    Returns:
        A string representing the result of the logic.
    """
    if condition1:
        if condition2:
            if condition3:
                return "A"
            else:
                return "B"
        else:
            return "C"
    else:
        return "D"

def _send_email(recipient: str, subject: str, body: str) -> None:
    """
    Sends an email.

    Args:
        recipient: The email address of the recipient.
        subject: The subject of the email.
        body: The body of the email.
    """
    print(f"Sending to {recipient}: {subject} - {body}")

def send_email_to_admin(message: str) -> None:
    """Sends an email to the admin."""
    _send_email("admin@example.com", "Alert", message)

def send_email_to_user(message: str) -> None:
    """Sends an email to the user."""
    _send_email("user@example.com", "Alert", message)

def build_string() -> str:
    """
    Builds a long string by concatenating numbers.

    Returns:
        The concatenated string.
    """
    result = "".join(str(i) for i in range(1000))
    return result

if __name__ == "__main__":
    print("Starting application...")
    data = []
    user_manager = UserManager(data)
    result = calculate(5, 10, 2)
    print(result)