/* Meridian practice: summarize fictional ticket states. */
#include <stddef.h>
#include <stdio.h>

enum ticket_state { OPEN, RESOLVED };

int main(void) {
    const enum ticket_state states[] = {OPEN, RESOLVED, OPEN};
    size_t open_count = 0;
    size_t resolved_count = 0;

    for (size_t i = 0; i < sizeof states / sizeof states[0]; ++i) {
        if (states[i] == OPEN) {
            ++open_count;
        } else {
            ++resolved_count;
        }
    }
    printf("Open: %zu, Resolved: %zu\n", open_count, resolved_count);
    return 0;
}
