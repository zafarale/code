def classify_character(character: str):
    # A category is chosen from the character text.
    if len(character) != 1:
        return "UNKNOWN"
    if character in "0123456789":
        return "DIGIT"
    if character in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ":
        return "VARIABLE"
    if character in "+-":
        return "OPERATOR"
    if character in " \t\n\r\f\v":
        return "WHITESPACE"
    return "UNKNOWN"


def parse_expression(expression: str):
    # Visit one character at a time, from left to right.
    for character in expression:
        category = classify_character(character)
        if category == "UNKNOWN":
            raise ValueError(f"Invalid character: {character!r}")

    # Every character was known, so return the unchanged text.
    return expression


def parse_equation(expression: str):
    # Split the expression into left-hand side and right-hand side of the equation
    lhsrhs = expression.split("=")

    if len(lhsrhs) != 2:
        raise ValueError(
            "An equation must contain exactly one '='"
        )

    # Unpacking assigns the first item to lhs and the second to rhs.
    lhs, rhs = lhsrhs

    # Remove surrounding whitespace before checking whether each side is empty.
    lhs = lhs.strip()
    rhs = rhs.strip()

    if not lhs:
        raise ValueError("Missing left-hand expression")

    if not rhs:
        raise ValueError("Missing right-hand expression")
    

    # Return a tuple of two strings; the comma creates the tuple without parentheses.
    return lhs, rhs