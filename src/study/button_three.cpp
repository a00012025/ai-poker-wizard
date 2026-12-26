// Offline, independent full deals for scripts.study_button_three.
#include "poker_deck.hpp"

#include <algorithm>
#include <array>
#include <iostream>
#include <vector>

using namespace poker;

struct Range {
    std::vector<Cards> hands;
    std::vector<double> cdf;
    double total = 0;

    void add(Cards mask, double weight) {
        if (!weight) return;
        hands.push_back(mask);
        cdf.push_back(total += weight);
    }

    Cards pick(Engine& rng) const {
        auto it = std::upper_bound(cdf.begin(), cdf.end(), total * uniform(rng));
        return hands[it - cdf.begin()];
    }
};

using Ranges = std::array<Range, 7>;  // BTN, SB, then UTG through CO

// Draw each range independently, after removing BB. Reject the *whole*
// proposal on any overlap. Redrawing only the conflicting hand would make
// its denominator depend on the earlier holdings, biasing their frequencies.
bool sample(const Ranges& ranges, Cards hero, int players, int n, Engine& rng) {
    int counts[3][3][3]{};
    int rejected = 0;
    for (int accepted = 0; accepted < n;) {
        Cards used = hero, hands[7];
        int i = 0;
        for (; i < players; ++i) {
            hands[i] = ranges[i].pick(rng);
            if (hands[i] & used) break;
            used |= hands[i];
        }
        if (i != players) {
            if (++rejected == 1000000) return false;
            continue;
        }
        rejected = 0;
        ++accepted;

        Cards board = 0;
        for (int k = 0; k < 5; ++k) {
            Cards next;
            do { next = card[int(52 * uniform(rng))]; } while (next & (used | board));
            board |= next;
        }
        int h = score(board | hero), b = score(board | hands[0]), s = score(board | hands[1]);
        // A seat's rank is the number of weaker players. All ties survive.
        ++counts[(h > b) + (h > s)][(b > h) + (b > s)][(s > h) + (s > b)];
    }
    for (int h = 0; h < 3; ++h)
        for (int b = 0; b < 3; ++b)
            for (int s = 0; s < 3; ++s)
                if (counts[h][b][s])
                    std::cout << players << ' ' << h << ' ' << b << ' ' << s << ' '
                              << counts[h][b][s] << '\n';
    return true;
}

int main() {
    initialize();
    int a, b, n;
    std::uint64_t seed;
    if (!(std::cin >> a >> b >> n >> seed)) return 1;
    Cards hero = card[a] | card[b];
    Ranges ranges;
    for (int i = 0; i < 1326; ++i) {
        if (!(std::cin >> a >> b)) return 1;
        Cards pair = card[a] | card[b];
        for (auto& range : ranges) {
            double weight;
            if (!(std::cin >> weight) || weight < 0) return 1;
            if (!(pair & hero)) range.add(pair, weight);
        }
    }
    for (const auto& range : ranges) if (range.hands.empty()) return 2;
    for (int players : {2, 7}) {
        Engine rng(seed + (players == 7));
        if (!sample(ranges, hero, players, n, rng)) return 2;
    }
}
