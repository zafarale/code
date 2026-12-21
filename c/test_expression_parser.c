#include "expression_parser.h"

#include <assert.h>
#include <stdio.h>
#include <string.h>

int main(void)
{
    char *lhs;
    char *rhs;
    char valid[] = "  x + 2 = 10  ";

    assert(parse_equation(valid, &lhs, &rhs));
    assert(strcmp(lhs, "x + 2") == 0);
    assert(strcmp(rhs, "10") == 0);

    const char *invalid[] = {
        "=x", "=10", "x+2", "x=", "10=", "=", "",
        "   = 10", "x =   ", "\t= 10", "x =\t", "x = 2 = 3"
    };
    for (size_t i = 0; i < sizeof(invalid) / sizeof(invalid[0]); i++) {
        char input[32];
        strcpy(input, invalid[i]);
        if (parse_equation(input, &lhs, &rhs)) {
            fprintf(stderr, "Expected rejection for '%s'\n", invalid[i]);
            return 1;
        }
    }

    assert(!parse_equation(NULL, &lhs, &rhs));
    char input[] = "x=1";
    assert(!parse_equation(input, NULL, &rhs));
    assert(!parse_equation(input, &lhs, NULL));
    puts("C parser tests passed");
    return 0;
}
