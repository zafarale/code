from ExpressionParser import parse_equation


def test_parse_algebraic_equation():
    # Unpack the returned pair into separate left- and right-hand values.
    lhs, rhs = parse_equation("x + 2=10")
    assert lhs == "x + 2"
    assert rhs == "10"


def test_removes_surrounding_whitespace():
    lhs, rhs = parse_equation("  x + 2 = 10  ")
    assert lhs == "x + 2"
    assert rhs == "10"


def test_rejects_incomplete_equations():

    invalid_equations = [
        "=x",
        "=10",
        "x+2",
        "x=",
        "10=",
        "=",
        "",
        # A side containing only spaces is also empty.
        "   = 10",
        "x =   "
    ]

    for expression in invalid_equations:

        try:
            parse_equation(expression)

        except ValueError:
            continue

        assert False, f"Expected ValueError for {expression!r}"