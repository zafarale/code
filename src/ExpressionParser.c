#include "ExpressionParser.h"

/* A negative value cannot be an index, so it can signal an invalid equation. */
static const int INVALID = -1;

CharacterCategory classify_character(char character)
{
    /* A digit is one of the ten ASCII characters 0 through 9. */
    if (character >= '0' && character <= '9') {
        return DIGIT;
    }
    /* A variable is one ASCII letter, in either lowercase or uppercase. */
    if ((character >= 'a' && character <= 'z') ||
        (character >= 'A' && character <= 'Z')) {
        return VARIABLE;
    }
    /* These are the only operators in this beginner parser. */
    if (character == '+' || character == '-') {
        return OPERATOR;
    }
    /* C represents whitespace as several separate character values. */
    if (character == ' ' || character == '\t' || character == '\n' ||
        character == '\r' || character == '\f' || character == '\v') {
        return WHITESPACE;
    }
    /* Every other character is unknown until a later lesson adds support. */
    return UNKNOWN;
}

bool parse_expression(const char expression[])
{
    /* C strings end at '\0', so the loop visits every real character. */
    for (int index = 0; expression[index] != '\0'; index++) {
        /* Unknown characters cannot belong to a valid beginner expression. */
        if (classify_character(expression[index]) == UNKNOWN) {
            return false;
        }
    }
    return true;
}

/* Find the index and check that there is exactly one equals sign.
   A C string ends with '\0'; indexes start at zero. */
static int find_equals(const char expression[])
{
    int position = INVALID;
    /* Start at index 0. Check each character until '\0' marks the end.
       After each character, index++ moves to the next one. */
    for (int index = 0; expression[index] != '\0'; index++) {
        if (expression[index] == '=') {
            if (position != INVALID) {
                return INVALID;
            }
            position = index;
        }
    }
    return position;
}

/* A range includes start but not end. Move start past leading spaces. */
static int skip_leading_spaces(const char expression[], int start, int end)
{
    while (start < end && expression[start] == ' ') {
        start++;
    }
    return start;
}

/* Since end is excluded, end - 1 is the last character in the range.
   && checks that the range is not empty before reading that character. */
static int skip_trailing_spaces(const char expression[], int start, int end)
{
    while (end > start && expression[end - 1] == ' ') {
        end--;
    }
    return end;
}

/* const means the function reads the input without changing its characters.
   sides holds the start index and length of each side when the result is true. */
bool parse_equation(const char expression[], int sides[4])
{
    /* A negative result means no '=' or more than one.
       Zero is a valid index, even though its left side is empty. */
    int position = find_equals(expression);
    if (position < 0) {
        return false;
    }

    /* Count characters up to the final '\0'. */
    int length = 0;
    while (expression[length] != '\0') {
        length++;
    }

    /* For "x=10", the left range is [0, 1) and the right range is [2, 4). */
    int left_start = skip_leading_spaces(expression, 0, position);
    int left_end = skip_trailing_spaces(expression, left_start, position);
    int right_start = skip_leading_spaces(expression, position + 1, length);
    int right_end = skip_trailing_spaces(expression, right_start, length);

    /* Equal boundaries mean an empty range. || means "or":
       reject either empty side after removing surrounding spaces. */
    if (left_start == left_end || right_start == right_end) {
        return false;
    }

    /* Instead of copying the sides into new strings, record where each starts
       and how many characters it contains. The caller can use these values
       to read both sides from the original input.

       For "  x + 2 = 10  ", the values are 2, 5, 10 and 2:
       "x + 2" starts at index 2 and has 5 characters;
       "10" starts at index 10 and has 2 characters. */
    sides[0] = left_start;              /* Start of the left side. */
    sides[1] = left_end - left_start;   /* Length of the left side. */
    sides[2] = right_start;             /* Start of the right side. */
    sides[3] = right_end - right_start; /* Length of the right side. */
    return true;
}
