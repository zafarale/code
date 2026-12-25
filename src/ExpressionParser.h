#ifndef EXPRESSION_PARSER_H
#define EXPRESSION_PARSER_H

#include <stdbool.h>

typedef enum {
    DIGIT,
    VARIABLE,
    OPERATOR,
    WHITESPACE,
    UNKNOWN
} CharacterCategory;

/* Classify one character; UNKNOWN means it is not supported yet. */
CharacterCategory classify_character(char character);

/* Check every character; true means no character is UNKNOWN. */
bool parse_expression(const char expression[]);

/* On success: sides contains left start, left length, right start, right length.
   On failure: sides is unchanged. The input is never modified.
   Assumes a valid input string and output array, and a length that fits in int. */
bool parse_equation(const char expression[], int sides[4]);

#endif
