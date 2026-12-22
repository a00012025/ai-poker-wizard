// Numerical kernel for python -m scripts.study_bunching. No external libraries.
// Compile with c++ -std=c++20 -O3 -ffp-contract=off src/study/bunching.cpp -o bunching
// See bunching.py for the physical holdings, input validation and estimates.
#include <algorithm>
#include <array>
#include <bit>
#include <cstdint>
#include <iomanip>
#include <iostream>
#include <random>
#include <stdexcept>
#include <vector>

using namespace std;
using Cards = uint64_t;
using Engine = mt19937_64;

// The four 16-bit lanes are suits. Each stores 13 rank bits. Score compares
// category, ranks that play, then kickers, as in cloudflare/study/runout.js.
constexpr int base = 1 << 13, category = base * base;
int high[base], two[base], three[base], four[base], five[base], straight[base], flush_score[base];
Cards card[52];

void initialize() {
    for (int i = 0; i < 52; ++i) card[i] = 1ULL << ((i % 4) * 16 + i / 4);
    for (int r = 1; r < base; ++r) {
        int top = high[r] = bit_floor(unsigned(r)), rest = r ^ top;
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

int half_pots(Cards hero, Cards villain, Cards board) {
    int h = score(hero | board), v = score(villain | board);
    return 2 * (h > v) + (h == v);
}

struct Holding {
    int a, b, group;
    double weight;
    Cards cards;
    double equity = 0;
};

void enumerate(Cards hero, Holding& v) {
    Cards deck[48];
    int n = 0, wins = 0;
    for (Cards x : card)
        if (!(x & (hero | v.cards))) deck[n++] = x;
    for (int i = 0; i < 44; ++i)
        for (int j = i + 1; j < 45; ++j)
            for (int k = j + 1; k < 46; ++k)
                for (int l = k + 1; l < 47; ++l) {
                    Cards board = deck[i] | deck[j] | deck[k] | deck[l];
                    for (int m = l + 1; m < 48; ++m)
                        wins += half_pots(hero, v.cards, board | deck[m]);
                }
    v.equity = wins / (2.0 * 1712304); // C(48,5)
}

struct Fold {
    double total = 0, by_card[52]{}, freq[52][52]{};

    void add(int a, int b, double f) {
        total += f;
        by_card[a] += f;
        by_card[b] += f;
        freq[a][b] = freq[b][a] = f;
    }

    // E[P(fold | hand)] among the legal hands. A pair of blocked cards
    // was subtracted twice, so add it back once.
    double probability(const int* blocked, int n) const {
        double sum = total;
        for (int i = 0; i < n; ++i) {
            int a = blocked[i];
            sum -= by_card[a];
            for (int j = 0; j < i; ++j) sum += freq[a][blocked[j]];
        }
        return 2 * sum / ((52 - n) * (51 - n));
    }
};

// mt19937_64 is standardized. Avoid library-specific discrete distributions.
double uniform(Engine& rng) { return double(rng() >> 11) * 0x1p-53; }

struct Deal {
    Cards mask;
    int blocked[21]; // two players, five community cards, up to six folded hands
    int n = 0;

    int draw(Engine& rng) {
        int i;
        do { i = int(52 * uniform(rng)); } while (card[i] & mask);
        return i;
    }

    void take(int i) {
        blocked[n++] = i;
        mask |= card[i];
    }

    // Direct cross-check: draw uniformly and multiply the actual likelihoods.
    // Main estimator: propose the next pair with probability proportional to
    // its fold frequency among remaining hands. Importance correction is the
    // mean fold probability at this step, NOT a second fold-frequency factor.
    double fold(Engine& rng, const Fold& table, bool direct, bool last) {
        double mean = table.probability(blocked, n);
        if (!direct && mean <= 1e-12) return 0;
        if (!direct && last) return mean;
        for (;;) {
            int a = draw(rng), b = draw(rng);
            if (a == b) continue;
            double f = table.freq[a][b];
            if (!direct && uniform(rng) >= f) continue;
            take(a);
            take(b);
            return direct ? f : mean;
        }
    }
};

struct Batch {
    double mass = 0, composition = 0, runout = 0, hits = 0;
    double share[2]{}, equity[2]{};

    void record(const Holding& v, double result, double mean, double w, double center) {
        // Under the unconditioned sampling law E[e(v)-mean]=E[Y-e(v)]=0.
        // Subtracting a fixed center reduces variance without altering the
        // population estimand. Use the same denominator for both terms.
        mass += w;
        double delta = w - center;
        composition += delta * (v.equity - mean);
        runout += delta * (result - v.equity);
        if (v.group >= 0) {
            share[v.group] += delta;
            equity[v.group] += delta * result;
        }
    }
};

// One independent, exactly conditioned deal for each pair of proposal
// batches. Uniform hidden pairs are accepted with their actual fold
// probabilities. The first acceptance in each group conditions on that
// group as well. No importance weights enter these observations.
template<class Pick>
void anchors(Engine& rng, Pick pick, int h1, int h2, const vector<Fold>& folds,
             int count, double mean, const double groups[2][2]) {
    Cards hero = card[h1] | card[h2];
    double composition = 0, runout = 0, share[2]{}, result[2]{};
    bool have = false, seen[] = {!groups[0][0], !groups[1][0]};
    for (int trial = 0; !have || !seen[0] || !seen[1]; ++trial) {
        if (trial == 1000000) throw runtime_error("No accepted conditional deal");
        const auto& v = pick();
        Deal d{hero | v.cards, {h1, h2, v.a, v.b}, 4};
        int k = 0;
        while (k < count) {
            double freq = d.fold(rng, folds[k], true, false);
            if (uniform(rng) >= freq) break;
            ++k;
        }
        if (k != count) continue;
        Cards dead = d.mask;
        for (int j = 0; j < 5; ++j) d.take(d.draw(rng));
        double y = 0.5 * half_pots(hero, v.cards, d.mask ^ dead);
        if (!have) {
            composition = v.equity - mean;
            runout = y - v.equity;
            if (v.group >= 0) share[v.group] = 1;
            have = true;
        }
        if (v.group >= 0 && !seen[v.group]) {
            result[v.group] = y;
            seen[v.group] = true;
        }
    }
    cout << composition << ' ' << runout;
    for (int g = 0; g < 2; ++g) cout << ' ' << share[g] << ' ' << result[g];
    cout << '\n';
}

int main() {
    initialize();
    int h1, h2, batches, size, num_folds;
    uint64_t seed;
    bool direct, anchored;
    if (!(cin >> h1 >> h2 >> batches >> size >> num_folds >> seed >> direct >> anchored)) return 1;
    Cards hero = card[h1] | card[h2];
    // Any board card with either of hero's ranks, independent of its suit.
    Cards targets = ((1ULL << (h1 / 4)) | (1ULL << (h2 / 4))) * 0x0001000100010001ULL;
    vector<Fold> folds(num_folds);
    vector<Holding> hands;
    vector<double> cdf;
    double total = 0;
    for (int n = 0; n < 1326; ++n) {
        int a, b, group;
        double freq;
        if (!(cin >> a >> b >> group >> freq)) return 1;
        Cards pair = card[a] | card[b];
        if (freq && !(pair & hero)) {
            hands.push_back({a, b, group, freq, pair});
            cdf.push_back(total += freq);
        }
        for (auto& fold : folds) {
            if (!(cin >> freq)) return 1;
            fold.add(a, b, freq);
        }
    }
    if (hands.empty()) return 1;
    double mean = 0, groups[2][2]{};
    for (auto& v : hands) {
        enumerate(hero, v);
        double p = v.weight / total;
        mean += p * v.equity;
        if (v.group >= 0) {
            groups[v.group][0] += p;
            groups[v.group][1] += p * v.equity;
        }
    }
    cout << setprecision(17) << mean;
    for (auto& group : groups) cout << ' ' << group[0] << ' ' << group[1];
    cout << '\n';
    vector<double> centers;
    int known[] = {h1, h2};
    double center = direct ? 0 : 1;
    for (const auto& f : folds) centers.push_back(center *= f.probability(known, 2));
    Engine rng(seed);
    auto pick = [&]() -> const Holding& {
        auto it = lower_bound(cdf.begin(), cdf.end(), uniform(rng) * total);
        return hands[it - cdf.begin()];
    };
    for (int i = 0; i < batches; ++i) {
        Batch steps[2];
        for (int j = 0; j < size; ++j) {
            const auto& v = pick();
            Deal deal{hero | v.cards, {h1, h2, v.a, v.b}, 4};
            while (deal.n < 9) deal.take(deal.draw(rng));
            Cards board = deal.mask ^ (hero | v.cards);
            double y = 0.5 * half_pots(hero, v.cards, board), w = 1;
            for (int k = 0; k < num_folds; ++k) {
                bool last = k + 1 == num_folds;
                if (w) w *= deal.fold(rng, folds[k], direct, last);
                if (k == 3 || last) steps[k != 3].record(v, y, mean, w, centers[k]);
                if (last && (board & targets)) steps[k != 3].hits += w;
            }
        }
        for (int s = 0; s <= int(num_folds > 4); ++s) {
            const auto& r = steps[s];
            cout << r.mass << ' ' << r.composition << ' ' << r.runout;
            for (int g = 0; g < 2; ++g) {
                double offset = size * centers[s ? num_folds - 1 : 3];
                cout << ' ' << r.share[g] + offset * groups[g][0]
                     << ' ' << r.equity[g] + offset * groups[g][1];
            }
            cout << ' ' << r.hits << '\n';
        }
    }
    if (anchored) {
        for (int i = 0; i < batches / 2; ++i) {
            anchors(rng, pick, h1, h2, folds, 4, mean, groups);
            if (num_folds > 4) anchors(rng, pick, h1, h2, folds, num_folds, mean, groups);
        }
    }
}
