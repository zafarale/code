#ifndef EXPRESSION_PARSER_H
#define EXPRESSION_PARSER_H

#include <stdbool.h>

/* On success: sides contains left start, left length, right start, right length.
   On failure: sides is unchanged. The input is never modified.
   Assumes a valid input string and output array, and a length that fits in int. */
bool parse_equation(const char expression[], int sides[4]);

#endif
