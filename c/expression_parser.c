#include "expression_parser.h"

#include <ctype.h>
#include <string.h>

static char *trim(char *text)
{
    while (isspace((unsigned char)*text)) {
        text++;
    }

    char *end = text + strlen(text);
    while (end > text && isspace((unsigned char)end[-1])) {
        *--end = '\0';
    }
    return text;
}

bool parse_equation(char *expression, char **lhs, char **rhs)
{
    if (expression == NULL || lhs == NULL || rhs == NULL) {
        return false;
    }

    char *equals = strchr(expression, '=');
    if (equals == NULL || strchr(equals + 1, '=') != NULL) {
        return false;
    }

    *equals = '\0';
    *lhs = expression;
    *rhs = equals + 1;

    if (**lhs == '\0' || **rhs == '\0') {
        return false;
    }

    *lhs = trim(*lhs);
    *rhs = trim(*rhs);
    return true;
}
