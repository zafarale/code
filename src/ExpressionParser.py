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