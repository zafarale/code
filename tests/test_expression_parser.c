#include "ExpressionParser.h"

#include <assert.h>
#include <stdio.h>
#include <string.h>

static void assert_side(const char input[], size_t start, size_t length,
                        const char expected[])
{
    assert(length == strlen(expected));
    for (size_t i = 0; i < length; i++) {
        assert(input[start + i] == expected[i]);
    }
}

int main(void)
{
    const char valid[] = "  x + 2 = 10  ";
    EquationParts result = parse_equation(valid);

    /* The indexes identify both sides without changing the original input. */
    assert(result.valid);
    assert_side(valid, result.lhs_start, result.lhs_length, "x + 2");
    assert_side(valid, result.rhs_start, result.rhs_length, "10");
    assert(strcmp(valid, "  x + 2 = 10  ") == 0);

    const char compact[] = "x=1";
    result = parse_equation(compact);
    assert(result.valid);
    assert_side(compact, result.lhs_start, result.lhs_length, "x");
    assert_side(compact, result.rhs_start, result.rhs_length, "1");

    /* Index ranges do not impose a fixed maximum equation length. */
    char long_equation[1026];
    for (size_t i = 0; i < 1023; i++) {
        long_equation[i] = 'x';
    }
    long_equation[1023] = '=';
    long_equation[1024] = '1';
    long_equation[1025] = '\0';
    result = parse_equation(long_equation);
    assert(result.valid);
    assert(result.lhs_start == 0 && result.lhs_length == 1023);
    assert_side(long_equation, result.rhs_start, result.rhs_length, "1");

    /* Missing sides, whitespace-only sides and extra equals signs are invalid. */
    const char invalid[][32] = {
        "=x", "=10", "x+2", "x=", "10=", "=", "",
        "   = 10", "x =   ", "\t= 10", "x =\t", "x = 2 = 3"
    };
    for (size_t i = 0; i < sizeof(invalid) / sizeof(invalid[0]); i++) {
        if (parse_equation(invalid[i]).valid) {
            fprintf(stderr, "Expected rejection for '%s'\n", invalid[i]);
            return 1;
        }
    }

    assert(!parse_equation(NULL).valid);
    puts("C parser tests passed");
    return 0;
}
