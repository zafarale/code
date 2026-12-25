#include "ExpressionParser.h"

#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Check a side using its start index and length, without copying it. */
static void assert_side(const char input[], int start, int length,
                        const char expected[])
{
    assert(length >= 0);

    /* Compare each character, checking that the expected side has not ended. */
    for (int i = 0; i < length; i++) {
        assert(expected[i] != '\0');
        assert(input[start + i] == expected[i]);
    }
    /* The expected text must end after the matched characters. */
    assert(expected[length] == '\0');
}

static void test_parse_algebraic_equation(void)
{
    const char equation[] = "x + 2=10";
    int sides[4] = {0};

    /* A valid result gives the start and length of each side. */
    assert(parse_equation(equation, sides));
    assert_side(equation, sides[0], sides[1], "x + 2");
    assert_side(equation, sides[2], sides[3], "10");
}

static void test_removes_surrounding_spaces(void)
{
    const char equation[] = "  x + 2 = 10  ";
    int sides[4] = {0};

    assert(parse_equation(equation, sides));
    assert_side(equation, sides[0], sides[1], "x + 2");
    assert_side(equation, sides[2], sides[3], "10");
}

/* Check one incomplete equation and show it if the parser accepts it. */
static void assert_rejected(const char equation[])
{
    int sides[4] = {0};
    if (parse_equation(equation, sides)) {
        /* stderr is for errors; exit(1) stops the program with a failure. */
        fprintf(stderr, "Expected rejection for '%s'\n", equation);
        exit(1);
    }
}

static void test_rejects_incomplete_equations(void)
{
    assert_rejected("=x");
    assert_rejected("=10");
    assert_rejected("x+2");
    assert_rejected("x=");
    assert_rejected("10=");
    assert_rejected("=");
    assert_rejected("");
    assert_rejected("   = 10");
    assert_rejected("x =   ");
}

static void test_classify_character(void)
{
    /* Check each category and the unknown category. */
    assert(classify_character('2') == DIGIT);
    assert(classify_character('x') == VARIABLE);
    assert(classify_character('Z') == VARIABLE);
    assert(classify_character('+') == OPERATOR);
    assert(classify_character('-') == OPERATOR);
    assert(classify_character(' ') == WHITESPACE);
    assert(classify_character('\t') == WHITESPACE);
    assert(classify_character('@') == UNKNOWN);
    assert(classify_character('=') == UNKNOWN);
}

static void test_parse_expression(void)
{
    assert(parse_expression("2x + 12"));
    assert(parse_expression("x - 2"));
    assert(!parse_expression("x + @"));
    assert(!parse_expression("x=2"));
}

/* main runs every test without an argument, or one named test from CTest.
   This makes the same executable useful from the command line and VS Code. */
int main(int argument_count, char *arguments[])
{
    if (argument_count == 1) {
        test_parse_algebraic_equation();
        test_removes_surrounding_spaces();
        test_rejects_incomplete_equations();
        test_classify_character();
        test_parse_expression();
        puts("C parser tests passed");
        return 0;
    }

    if (argument_count == 2) {
        if (strcmp(arguments[1], "parse_algebraic_equation") == 0) {
            test_parse_algebraic_equation();
        } else if (strcmp(arguments[1], "removes_surrounding_spaces") == 0) {
            test_removes_surrounding_spaces();
        } else if (strcmp(arguments[1], "rejects_incomplete_equations") == 0) {
            test_rejects_incomplete_equations();
        } else if (strcmp(arguments[1], "classify_character") == 0) {
            test_classify_character();
        } else if (strcmp(arguments[1], "parse_expression") == 0) {
            test_parse_expression();
        } else {
            fprintf(stderr, "Unknown test: %s\n", arguments[1]);
            return 2;
        }
        puts("C parser test passed");
        return 0;
    }

    fprintf(stderr, "Usage: test_expression_parser [test-name]\n");
    return 2;
}
