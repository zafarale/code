#ifndef EXPRESSION_PARSER_H
#define EXPRESSION_PARSER_H

#include <stdbool.h>
#include <stddef.h>

typedef struct {
    bool valid;
    size_t lhs_start;
    size_t lhs_length;
    size_t rhs_start;
    size_t rhs_length;
} EquationParts;

/* Ranges refer to the unchanged input and are meaningful when valid is true. */
EquationParts parse_equation(const char expression[]);

#endif
