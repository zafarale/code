from ExpressionParser import classify_character, parse_equation, parse_expression


def test_classify_character():
    assert classify_character("2") == "DIGIT"
    assert classify_character("x") == "VARIABLE"
    assert classify_character("Z") == "VARIABLE"
    assert classify_character("+") == "OPERATOR"
    assert classify_character("-") == "OPERATOR"
    assert classify_character(" ") == "WHITESPACE"
    assert classify_character("\t") == "WHITESPACE"
    assert classify_character("@") == "UNKNOWN"
    assert classify_character("=") == "UNKNOWN"
    assert classify_character("") == "UNKNOWN"
    assert classify_character("xy") == "UNKNOWN"


def test_parse_expression():
    assert parse_expression("2x + 12") == "2x + 12"
    assert parse_expression("x - 2") == "x - 2"
    for expression, character in [("x + @", "@"), ("x=2", "=")]:
        try:
            parse_expression(expression)
        except ValueError as error:
            assert f"{character!r}" in str(error)
            continue
        assert False, f"Expected ValueError for {expression!r}"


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

