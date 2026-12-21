#ifndef EXPRESSION_PARSER_H
#define EXPRESSION_PARSER_H

#include <stdbool.h>

/* Splits a mutable string in place. Outputs are valid only when true is returned. */
bool parse_equation(char *expression, char **lhs, char **rhs);

#endif
