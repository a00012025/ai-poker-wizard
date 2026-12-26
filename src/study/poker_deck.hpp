// Shared by the offline heads-up and three-way showdown estimators.
#pragma once

#include <bit>
#include <cstdint>
#include <random>

namespace poker {
using Cards = std::uint64_t;
using Engine = std::mt19937_64;

// The four 16-bit lanes are suits. Each stores 13 rank bits. Score compares
// category, ranks that play, then kickers, as in cloudflare/study/runout.js.
constexpr int base = 1 << 13, category = base * base;
inline int high[base], two[base], three[base], four[base], five[base], straight[base], flush_score[base];
inline Cards card[52];

inline void initialize() {
    for (int i = 0; i < 52; ++i) card[i] = 1ULL << ((i % 4) * 16 + i / 4);
    for (int r = 1; r < base; ++r) {
        int top = high[r] = std::bit_floor(unsigned(r)), rest = r ^ top;
        two[r] = top | high[rest];
        three[r] = top | two[rest];
        four[r] = top | three[rest];
        five[r] = top | four[rest];
        int ends = r & (r << 1) & (r << 2) & (r << 3) & (r << 4);
        straight[r] = ends ? high[ends] : ((r & 0x100f) == 0x100f ? 8 : 0);
        if (four[r] != r)
            flush_score[r] = straight[r] ? 8 * category + straight[r] : 5 * category + five[r];
    }
}

inline int score(Cards hand) {
    int a = hand & 8191, b = (hand >> 16) & 8191;
    int c = (hand >> 32) & 8191, d = hand >> 48;
    int suited = flush_score[a] | flush_score[b] | flush_score[c] | flush_score[d];
    if (suited) return suited;
    int r = a | b | c | d, q = a & b & c & d;
    if (q) return 7 * category + q * base + high[r ^ q];
    int p = (a & b) | (c & d) | ((a | b) & (c | d));
    int t = high[((a & b) & (c | d)) | ((a | b) & (c & d))];
    if (t && (p ^ t)) return 6 * category + t * base + high[p ^ t];
    if (straight[r]) return 4 * category + straight[r];
    if (t) return 3 * category + t * base + two[r ^ t];
    if (p && p != high[p]) return 2 * category + two[p] * base + high[r ^ two[p]];
    if (p) return category + p * base + three[r ^ p];
    return five[r];
}

// Keep the sampler reproducible across standard-library implementations.
inline double uniform(Engine& rng) { return double(rng() >> 11) * 0x1p-53; }

}  // namespace poker
