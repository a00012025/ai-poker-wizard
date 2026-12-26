// Conditional on BB and five legal opening folds, enumerate *all* legal
// BTN/SB holdings. No community cards are needed for a preflop fold rate.
#include "poker_deck.hpp"

#include <algorithm>
#include <array>
#include <iomanip>
#include <iostream>
#include <vector>

using namespace poker;

// All holdings reaching this node, those with a recorded response, and
// the fold mass assuming missing responses never / always fold.
struct Mass {
    double all = 0, known = 0, lower = 0, upper = 0;

    void add(const Mass& m) {
        all += m.all;
        known += m.known;
        lower += m.lower;
        upper += m.upper;
    }
};

struct Pair {
    int a, b;
    Cards mask;
    Mass mass;
};

using Batch = std::array<double, 5>;
struct Ranges {
    std::vector<Pair> button, small;
    Mass same[52][52]{};

    void count(Cards used, Batch& out) const {
        Mass cards[52]{}, total{};
        for (const auto& p : button) {
            if (used & p.mask) continue;
            total.add(p.mass);
            cards[p.a].add(p.mass);
            cards[p.b].add(p.mass);
        }
        for (const auto& p : small) {
            if (used & p.mask) continue;
            // Exclude every BTN holding with either SB card. A holding
            // containing both was counted twice, so add one copy back.
            const Mass &a = cards[p.a], &b = cards[p.b], &both = same[p.a][p.b];
            double lower = total.lower - a.lower - b.lower + both.lower;
            out[0] += p.mass.all * (total.all - a.all - b.all + both.all);
            out[1] += p.mass.known * (total.known - a.known - b.known + both.known);
            out[2] += p.mass.lower * lower;
            out[3] += p.mass.upper * (total.upper - a.upper - b.upper + both.upper);
            out[4] += p.mass.all * lower;
        }
    }
};

struct Choice { double cumulative; Cards mask; };
using Folders = std::array<std::vector<Choice>, 5>;

// Each seat has its own fold strategy. Reject the entire joint draw on
// any collision. Holdings overlapping BB have already been removed.
Cards draw(const Folders& seats, Engine& rng, Cards hero) {
    for (int attempts = 0; attempts < 1000000; ++attempts) {
        Cards used = hero;
        for (const auto& choices : seats) {
            auto it = std::upper_bound(choices.begin(), choices.end(),
                uniform(rng) * choices.back().cumulative,
                [](double x, const Choice& c) { return x < c.cumulative; });
            if (used & it->mask) break;
            used |= it->mask;
        }
        if (std::popcount(used) == 12) return used;
    }
    return 0;
}

int main() {
    initialize();
    int a, b, batches, n;
    std::uint64_t seed;
    if (!(std::cin >> a >> b >> batches >> n >> seed)
        || a < 0 || a >= 52 || b < 0 || b >= 52 || a == b) return 1;
    Cards hero = card[a] | card[b];
    Engine rng(seed);
    Ranges ranges;
    Folders folders;
    for (int i = 0; i < 1326; ++i) {
        if (!(std::cin >> a >> b) || a < 0 || a >= 52 || b < 0 || b >= 52 || a == b) return 1;
        Cards pair = card[a] | card[b];
        for (auto seat : {&ranges.button, &ranges.small}) {
            double fold, call, unknown;
            if (!(std::cin >> fold >> call >> unknown) || std::min({fold,call,unknown}) < 0) return 1;
            Mass m{fold + call + unknown, fold + call, fold, fold + unknown};
            if (m.all > 0 && !(hero & pair)) seat->push_back({a,b,pair,m});
            if (seat == &ranges.button) ranges.same[a][b] = m;
        }
        for (auto& choices : folders) {
            double w;
            if (!(std::cin >> w) || w < 0 || w > 1) return 1;
            if (w > 0 && !(hero & pair))
                choices.push_back({w + (choices.empty() ? 0 : choices.back().cumulative), pair});
        }
    }
    for (const auto& choices : folders) if (choices.empty()) return 2;
    std::cout << std::setprecision(17);
    for (int i = 0; i <= batches; ++i) {
        Batch row{};
        for (int j = 0; j < (i == 0 ? 1 : n); ++j) {
            Cards used = i == 0 ? hero : draw(folders, rng, hero);
            if (!used) return 2;
            ranges.count(used, row);
        }
        for (auto x : row) std::cout << x << ' ';
        std::cout << '\n';
    }
}
