/* UNIT 8: ALGORITHMS — divide & conquer, graphs, dynamic programming & backtracking */
LESSONS.push({
  id: 'sorting', unit: 8, title: 'Divide & conquer: sorting',
  q: 'Why can sorting be done in about n·log n steps, and how does SPLITTING a problem make it faster?',
  blocks: [
    B.p(R`<b>Divide and conquer</b>: split the problem into smaller copies of itself, solve each (recursively, lesson 14), then <b>combine</b> the answers. <b>Merge sort</b>: split the list in half, sort each half, then <i>merge</i> two sorted lists into one, which takes a single pass because you only ever compare the two front items. <b>Quicksort</b>: pick a pivot, split into smaller-than / equal / larger-than, sort the outer two, and concatenate.`),
    B.demo(R`def bubble(items):
    a, comps = items[:], 0
    for i in range(len(a)):
        for j in range(len(a) - 1 - i):
            comps += 1
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
    return a, comps

def merge_sort(items):
    if len(items) <= 1:
        return items, 0
    mid = len(items) // 2
    left, c1 = merge_sort(items[:mid])
    right, c2 = merge_sort(items[mid:])
    out, i, j, c = [], 0, 0, 0
    while i < len(left) and j < len(right):
        c += 1
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:], c1 + c2 + c

import random
random.seed(1)
for n in (100, 400, 1600):
    data = [random.randint(0, 9999) for _ in range(n)]
    print(n, "bubble:", bubble(data)[1], "merge sort:", merge_sort(data)[1])`, { title: 'Counting comparisons', note: 'Quadruple n: bubble grows ×16, merge sort only ×4.4. That is n² vs n·log n.' }),
    B.pred({
      id: 'sort-p1', q: 'Merge sort splits a list of 1,024 items in half repeatedly until pieces have 1 item. How many levels of splitting is that?',
      opts: ['10', '32', '512', '1,024'], ans: 0, run: false,
      why: R`Halving 1024 ten times gives 1 (2¹⁰ = 1024). Each level does about n comparisons in total (every item is merged once per level), so the cost is <b>n × log₂ n</b> ≈ 1024 × 10, versus n² ≈ 1,000,000 for a nested-loop sort. The "log" is the halving you met in binary search.`,
    }),
    B.pred({
      id: 'sort-p2', q: 'Quicksort always uses the FIRST item as its pivot. On an already-sorted list, how does it behave?',
      opts: ['Best case: very fast', 'Worst case: each split peels off one item, so about n levels → quadratic', 'It fails to terminate', 'Same as random input'], ans: 1, run: false,
      why: R`With a sorted list and first-item pivot, "smaller than pivot" is empty and "larger" is everything else, so the problem shrinks by only ONE item per level: n levels × n work = n². Good pivots split evenly (middle item, random item, median-of-three). Quicksort is fast <i>on average</i>; merge sort is n·log n <i>always</i>, which is why Python's own sort (Timsort) is built on merging.`,
    }),
    B.pred({
      id: 'sort-p3', q: 'What does this print?',
      code: R`pairs = [("b", 1), ("a", 1), ("c", 0)]
print(sorted(pairs, key=lambda p: p[1]))`,
      opts: [R`[('c', 0), ('a', 1), ('b', 1)]`, R`[('c', 0), ('b', 1), ('a', 1)]`, R`[('a', 1), ('b', 1), ('c', 0)]`, 'An error'], ans: 1,
      why: R`Python's sort is <b>stable</b>: items that compare equal (both have key 1) keep their original relative order (<code>b</code> before <code>a</code>). That lets you sort by one key, then by another, and have the first ordering survive within ties.`,
    }),
    B.why(R`<b>Why does splitting help?</b> Work per item grows with the <i>number of times you handle each item</i>. A nested loop handles each item n times. Halving handles each item only log n times (once per level), because after each split the pieces are half the size. Whenever you can cut a problem in half and combine cheaply, expect log n to appear. It is the same reason binary search is fast (lesson 23).`),
    B.ex({
      id: 'sort-merge', title: 'merge two sorted lists',
      prompt: R`Write <code>merge(a, b)</code>: given two ALREADY sorted lists, return one sorted list containing all items, in a single pass (two indexes, compare the fronts). Don't use <code>sorted</code> or <code>.sort</code>.`,
      starter: R`def merge(a, b):
    pass
`,
      tests: [
        ['merge([1, 4], [2, 3]) == [1, 2, 3, 4]', 'interleaved'], ['merge([], [1, 2]) == [1, 2] and merge([1, 2], []) == [1, 2]', 'one side empty'], ['merge([1, 1, 2], [1, 3]) == [1, 1, 1, 2, 3]', 'duplicates'],
        ['merge([5, 6, 7], [1, 2]) == [1, 2, 5, 6, 7]', 'unequal lengths'], ['"sorted(" not in src and ".sort(" not in src', 'no built-in sorting'],
      ],
      hints: [R`<code>i, j = 0, 0</code>. While both have items left, append the smaller front and advance that index.`, R`When one list runs out, append what remains of the other: <code>out + a[i:] + b[j:]</code>.`],
      sol: R`def merge(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]`,
    }),
    B.ex({
      id: 'sort-msort', title: 'merge_sort',
      prompt: R`<code>merge</code> is provided. Write <code>merge_sort(items)</code> recursively: base case (0 or 1 items), split in half, sort each half, merge. Return a NEW list; don't mutate the input.`,
      starter: R`def merge(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    return out + a[i:] + b[j:]

def merge_sort(items):
    pass
`,
      tests: [
        ['merge_sort([5, 2, 9, 1, 5, 6]) == [1, 2, 5, 5, 6, 9]', 'mixed'], ['merge_sort([]) == [] and merge_sort([1]) == [1]', 'tiny inputs'], ['merge_sort(list(range(300, 0, -1))) == list(range(1, 301))', 'reversed 300'],
        ['(lambda a: (merge_sort(a), a)[1])([3, 1, 2]) == [3, 1, 2]', 'input unchanged'], ['src.count("merge_sort(") >= 3', 'actually recursive'], ['"sorted(" not in src and ".sort(" not in src', 'no built-in sorting'],
      ],
      hints: [R`Base case: <code>if len(items) &lt;= 1: return items[:]</code>.`, R`<code>mid = len(items) // 2</code>, then <code>merge(merge_sort(items[:mid]), merge_sort(items[mid:]))</code>.`],
      sol: R`def merge(a, b):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    return out + a[i:] + b[j:]

def merge_sort(items):
    if len(items) <= 1:
        return items[:]
    mid = len(items) // 2
    return merge(merge_sort(items[:mid]), merge_sort(items[mid:]))`,
    }),
    B.ex({
      id: 'sort-quick', title: 'quick_sort',
      prompt: R`Write <code>quick_sort(items)</code> returning a new sorted list. Choose the <b>middle</b> item as pivot; build three lists (less, equal, greater); recurse on the outer two. No built-in sorting.`,
      starter: R`def quick_sort(items):
    pass
`,
      tests: [
        ['quick_sort([3, 6, 1, 8, 2, 9, 2]) == [1, 2, 2, 3, 6, 8, 9]', 'duplicates'], ['quick_sort([]) == []', 'empty'], ['quick_sort(list(range(500))) == list(range(500))', 'already sorted (middle pivot copes)'],
        ['quick_sort(list(range(400, 0, -1))) == list(range(1, 401))', 'reversed'], ['src.count("quick_sort(") >= 3', 'recursive'], ['"sorted(" not in src and ".sort(" not in src', 'no built-in sorting'],
      ],
      hints: [R`<code>pivot = items[len(items) // 2]</code>. The "equal" list handles duplicates and guarantees progress.`],
      sol: R`def quick_sort(items):
    if len(items) <= 1:
        return items[:]
    pivot = items[len(items) // 2]
    less = [x for x in items if x < pivot]
    equal = [x for x in items if x == pivot]
    greater = [x for x in items if x > pivot]
    return quick_sort(less) + equal + quick_sort(greater)`,
    }),
    B.ex({
      id: 'sort-inv', title: 'count_inversions',
      prompt: R`An <b>inversion</b> is a pair of positions <code>i &lt; j</code> with <code>items[i] &gt; items[j]</code>; the count measures how far a list is from sorted. Write <code>count_inversions(items)</code>. A double loop works; the challenge is to do it in n·log n by counting during a merge sort: when you take an item from the RIGHT half, it is smaller than every item still left in the left half.`,
      starter: R`def count_inversions(items):
    pass
`,
      tests: [
        ['count_inversions([1, 2, 3]) == 0', 'sorted'], ['count_inversions([3, 2, 1]) == 3', 'reversed'], ['count_inversions([2, 4, 1, 3, 5]) == 3', 'mixed'],
        ['count_inversions([]) == 0 and count_inversions([7]) == 0', 'tiny'], ['count_inversions(list(range(1500, 0, -1))) == 1500 * 1499 // 2', 'large reversed'], ['count_inversions([2, 2, 1]) == 2', 'equal items are not inversions'],
      ],
      hints: [R`Slow version first: two nested loops over pairs. Then think how <code>merge</code> could count instead.`, R`In the merge step, each time you take <code>right[j]</code> while <code>left[i:]</code> still has items, add <code>len(left) - i</code>.`],
      sol: R`def count_inversions(items):
    def sort(a):
        if len(a) <= 1:
            return a, 0
        mid = len(a) // 2
        left, x = sort(a[:mid])
        right, y = sort(a[mid:])
        out, i, j, cross = [], 0, 0, 0
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                out.append(left[i]); i += 1
            else:
                out.append(right[j]); j += 1
                cross += len(left) - i
        return out + left[i:] + right[j:], x + y + cross
    return sort(list(items))[1]`,
    }),
    B.recall('sort-r1', R`Why is merge sort n·log n?`, R`The list is halved about log₂ n times (levels), and at every level each item takes part in exactly one merge, costing about n comparisons in total. So n work × log n levels.`),
    B.recall('sort-r2', R`When does quicksort degrade to n², and how do you avoid it?`, R`When pivots split very unevenly (e.g. first-item pivot on sorted data), so each level removes just one item. Choose pivots that split evenly: the middle item, a random item, or median-of-three.`),
  ],
});

LESSONS.push({
  id: 'graphs', unit: 8, title: 'Graphs: BFS & DFS',
  q: 'How do you search a maze, a road map or a network of friends, and why does a QUEUE find the shortest route?',
  blocks: [
    B.p(R`A <b>graph</b> is things (<b>nodes</b>) and connections (<b>edges</b>). In Python the simplest representation is a dict mapping each node to a list of its neighbours (an <b>adjacency list</b>). Two classic ways to explore it: <b>BFS</b> (breadth-first) visits all nodes one step away, then two steps away, and so on, using a <b>queue</b>. <b>DFS</b> (depth-first) follows one path as deep as it can before backing up, using a <b>stack</b> (or recursion).`),
    B.demo(R`from collections import deque

graph = {"A": ["B", "C"], "B": ["D"], "C": ["D", "E"], "D": ["F"], "E": ["F"], "F": []}

def bfs(start):
    seen, order, queue = {start}, [], deque([start])
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in graph[node]:
            if nxt not in seen:
                seen.add(nxt)
                queue.append(nxt)
    return order

def dfs(node, seen=None):
    seen = seen if seen is not None else set()
    seen.add(node)
    order = [node]
    for nxt in graph[node]:
        if nxt not in seen:
            order += dfs(nxt, seen)
    return order

print("BFS:", bfs("A"))
print("DFS:", dfs("A"))`, { note: 'Compare the two orders. TRACE bfs and watch the queue.' }),
    B.pred({
      id: 'gr-p1', q: 'For the graph in the demo, in what order does BFS from "A" visit the nodes?',
      opts: ['A B D F C E', 'A B C D E F', 'A C B E D F', 'F E D C B A'], ans: 1,
      why: R`BFS goes <b>level by level</b>: A (distance 0), then B and C (1), then D and E (2), then F (3). Because the queue is first-in-first-out, everything closer is processed before anything farther, which is exactly why the <b>first time BFS reaches a node is by a shortest path</b> (fewest edges).`,
    }),
    B.pred({
      id: 'gr-p2', q: 'And DFS from "A" (neighbours tried in listed order)?',
      opts: ['A B C D E F', 'A B D F C E', 'A C E F D B', 'A B D C E F'], ans: 1,
      why: R`DFS dives: A → B → D → F (dead end), backs up to A's next unvisited neighbour C → (D and F are already seen) → E. A stack (or recursion) means "most recently discovered first", so it plunges along one path.`,
    }),
    B.pred({
      id: 'gr-p3', q: 'A graph has a cycle A→B→A. What happens to a search that does NOT remember which nodes it has visited?',
      opts: ['It still finishes', 'It loops forever', 'It skips node B', 'Python raises GraphError'], ans: 1, run: false,
      why: R`Without a <code>seen</code> set it walks A, B, A, B… forever. The visited set is the <b>termination argument</b> (lesson 5) for graph search: every node is processed at most once, so the number of steps is bounded by nodes + edges.`,
    }),
    B.why(R`<b>Which one when?</b> Need the <i>fewest steps</i> (shortest path in an unweighted graph, fewest moves in a puzzle, degrees of separation): <b>BFS</b>. Need to <i>explore everything</i>, detect cycles, find connected groups, or enumerate possibilities (backtracking, next lesson): <b>DFS</b>. Both visit each node and edge once, so both cost O(nodes + edges). A grid maze is just a graph where each open cell's neighbours are the open cells up, down, left and right. Weighted edges (roads with distances) need Dijkstra's algorithm, which is BFS with a priority queue.`),
    B.ex({
      id: 'gr-order', title: 'bfs_order',
      prompt: R`Write <code>bfs_order(graph, start)</code> returning the list of nodes in BFS visiting order (neighbours in the order listed). Use <code>collections.deque</code> and a <code>seen</code> set. Nodes unreachable from start are not included.`,
      starter: R`from collections import deque

def bfs_order(graph, start):
    pass
`,
      tests: [
        ['bfs_order({"A": ["B", "C"], "B": ["D"], "C": ["D", "E"], "D": ["F"], "E": ["F"], "F": []}, "A") == ["A", "B", "C", "D", "E", "F"]', 'demo graph'],
        ['bfs_order({"A": ["B"], "B": ["A"]}, "A") == ["A", "B"]', 'cycle terminates'], ['bfs_order({"A": [], "B": []}, "A") == ["A"]', 'unreachable nodes excluded'], ['bfs_order({"X": []}, "X") == ["X"]', 'single node'],
      ],
      hints: [R`Mark a node as seen when you ENQUEUE it, not when you dequeue it. Otherwise it can be queued twice.`],
      sol: R`from collections import deque

def bfs_order(graph, start):
    seen = {start}
    order = []
    queue = deque([start])
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in graph[node]:
            if nxt not in seen:
                seen.add(nxt)
                queue.append(nxt)
    return order`,
    }),
    B.ex({
      id: 'gr-short', title: 'shortest_path_length',
      prompt: R`Write <code>shortest_path_length(graph, a, b)</code>: the fewest EDGES from a to b, or <code>-1</code> if b can't be reached. (BFS where the queue holds <code>(node, distance)</code>.)`,
      starter: R`from collections import deque

def shortest_path_length(graph, a, b):
    pass
`,
      tests: [
        ['shortest_path_length({"A": ["B", "C"], "B": ["D"], "C": ["D", "E"], "D": ["F"], "E": ["F"], "F": []}, "A", "F") == 3', 'A to F'], ['shortest_path_length({"A": ["B"], "B": []}, "A", "A") == 0', 'same node'],
        ['shortest_path_length({"A": ["B"], "B": [], "C": []}, "A", "C") == -1', 'unreachable'], ['shortest_path_length({"A": ["B", "C"], "B": ["C"], "C": []}, "A", "C") == 1', 'direct edge beats the long way'],
      ],
      hints: [R`Start with <code>deque([(a, 0)])</code>. When you pop <code>(node, d)</code>: if node is b, return d. Push neighbours with <code>d + 1</code>.`],
      sol: R`from collections import deque

def shortest_path_length(graph, a, b):
    seen = {a}
    queue = deque([(a, 0)])
    while queue:
        node, d = queue.popleft()
        if node == b:
            return d
        for nxt in graph[node]:
            if nxt not in seen:
                seen.add(nxt)
                queue.append((nxt, d + 1))
    return -1`,
    }),
    B.ex({
      id: 'gr-comp', title: 'count_components',
      prompt: R`For an undirected graph (every node is a key; edges are listed on both ends) write <code>count_components(graph)</code>: the number of separate connected groups. Use DFS or BFS from every not-yet-seen node.`,
      starter: R`def count_components(graph):
    pass
`,
      tests: [
        ['count_components({"a": ["b"], "b": ["a"], "c": []}) == 2', 'two groups'], ['count_components({}) == 0', 'empty'], ['count_components({"a": [], "b": [], "c": []}) == 3', 'all isolated'],
        ['count_components({"a": ["b"], "b": ["a", "c"], "c": ["b"]}) == 1', 'chain'], ['count_components({"1": ["2"], "2": ["1"], "3": ["4"], "4": ["3"], "5": []}) == 3', 'three groups'],
      ],
      hints: [R`For each node not in <code>seen</code>: count += 1, then flood-fill everything reachable and add it to <code>seen</code>.`],
      sol: R`def count_components(graph):
    seen = set()
    count = 0
    for start in graph:
        if start in seen:
            continue
        count += 1
        stack = [start]
        seen.add(start)
        while stack:
            node = stack.pop()
            for nxt in graph[node]:
                if nxt not in seen:
                    seen.add(nxt)
                    stack.append(nxt)
    return count`,
    }),
    B.ex({
      id: 'gr-maze', title: 'grid_shortest (a maze)',
      prompt: R`A maze is a list of equal-length strings: <code>.</code> open, <code>#</code> wall, <code>S</code> start, <code>E</code> end. Moves are up/down/left/right (no diagonals). Write <code>grid_shortest(grid)</code>: the fewest steps from S to E, or <code>-1</code>. Treat each cell as a graph node and BFS.`,
      starter: R`from collections import deque

def grid_shortest(grid):
    pass
`,
      tests: [
        ['grid_shortest(["S.E"]) == 2', 'straight line'], ['grid_shortest(["S#E"]) == -1', 'blocked'], ['grid_shortest(["SE"]) == 1', 'adjacent'],
        ['grid_shortest(["S..", "##.", "E.."]) == 6', 'around a wall'], ['grid_shortest(["S...", ".##.", "...E"]) == 5', 'two equal routes'], ['grid_shortest(["S.#", "..#", "#.E"]) == 4', 'winding'],
      ],
      hints: [R`First find S and E by scanning rows and columns. Then BFS over <code>(row, col, steps)</code>.`, R`Neighbours: <code>(r+1,c), (r-1,c), (r,c+1), (r,c-1)</code>. Check bounds and <code>grid[r][c] != "#"</code>.`],
      sol: R`from collections import deque

def grid_shortest(grid):
    rows, cols = len(grid), len(grid[0])
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "S":
                start = (r, c)
            elif grid[r][c] == "E":
                end = (r, c)
    seen = {start}
    queue = deque([(start[0], start[1], 0)])
    while queue:
        r, c, d = queue.popleft()
        if (r, c) == end:
            return d
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != "#" and (nr, nc) not in seen:
                seen.add((nr, nc))
                queue.append((nr, nc, d + 1))
    return -1`,
    }),
    B.recall('gr-r1', R`Why does BFS find the shortest path in an unweighted graph?`, R`Its queue is first-in-first-out, so nodes are processed in order of distance from the start: everything at distance k before anything at k+1. The first time it reaches a node is therefore via the fewest edges.`),
    B.recall('gr-r2', R`What is the visited set for, and where does it connect to earlier lessons?`, R`It guarantees each node is processed once, so cycles can't cause infinite loops. It is the termination argument for graph search, just as a decreasing counter is for a while loop.`),
  ],
});

LESSONS.push({
  id: 'dp', unit: 8, title: 'Dynamic programming & backtracking',
  q: 'How do you solve a problem by REMEMBERING sub-answers, or by TRYING choices and undoing them?',
  blocks: [
    B.p(R`Two powerful ways to tame problems with exponentially many possibilities. <b>Dynamic programming (DP)</b>: the problem breaks into <i>overlapping</i> sub-problems whose answers combine into the whole (<i>optimal substructure</i>), so solve each sub-problem <b>once</b> and store it: lesson 14's memoisation, or a table filled from small to large. <b>Backtracking</b>: build a solution one choice at a time; if a partial solution can't possibly work, <b>abandon it</b> (prune) and <b>undo</b> the last choice to try the next: choose → explore → un-choose.`),
    B.pred({
      id: 'dp-p1', q: 'What is the MINIMUM number of coins to make 6 from coins [1, 3, 4]?',
      opts: ['3 (4 + 1 + 1)', '2 (3 + 3)', '6 (six 1s)', '1'], ans: 1,
      why: R`A <b>greedy</b> strategy (always take the biggest coin) picks 4+1+1 = 3 coins and is <i>wrong</i>; the best is 3+3 = 2 coins. When the locally best choice is not globally best, you must consider all options: DP does that efficiently by building answers for 0, 1, 2, … 6 using the previously computed ones: <code>best[a] = 1 + min(best[a - c] for each coin c)</code>.`,
    }),
    B.demo(R`def min_coins(coins, amount):
    INF = float("inf")
    best = [0] + [INF] * amount          # best[a] = fewest coins that make a
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and best[a - c] + 1 < best[a]:
                best[a] = best[a - c] + 1
    return best[amount] if best[amount] != INF else -1

print(min_coins([1, 3, 4], 6), min_coins([2], 3), min_coins([1, 2, 5], 11))

def subsets(items):
    out, chosen = [], []
    def explore(i):
        if i == len(items):
            out.append(chosen[:])
            return
        explore(i + 1)                 # choice 1: skip item i
        chosen.append(items[i])        # choice 2: take item i
        explore(i + 1)
        chosen.pop()                   # un-choose (backtrack)
    explore(0)
    return out

print(subsets([1, 2, 3]))`, { note: 'TRACE the subsets part and watch chosen grow and shrink: choose, explore, un-choose.' }),
    B.pred({
      id: 'dp-p2', q: 'How many ways are there to order 4 distinct items (permutations)?',
      code: R`from itertools import permutations
print(len(list(permutations(range(4)))))`,
      opts: ['4', '16', '24', '256'], ans: 2,
      why: R`4 × 3 × 2 × 1 = 24 (<b>n!</b>). Factorial growth is why brute-force search is hopeless for large n (20! ≈ 2.4 × 10¹⁸) and why <b>pruning</b> matters: backtracking abandons whole branches the moment a constraint is violated, without enumerating what lies beneath them.`,
    }),
    B.why(R`<b>The test for DP.</b> Ask: (1) Does the answer for size n depend on answers for smaller sizes? (2) Do the <i>same</i> smaller questions get asked repeatedly? If yes to both, store them. Naive Fibonacci (lesson 14) had both properties; a table makes it linear. <b>The test for backtracking.</b> You must <i>enumerate or find</i> arrangements under constraints (queens that don't attack, sudoku, subsets, paths). Recursion + "choose, explore, undo" + early rejection. DP <i>counts or optimises</i> over choices without listing them; backtracking <i>lists</i> them (cutting dead ends).`),
    B.ex({
      id: 'dp-coins', title: 'min_coins',
      prompt: R`Write <code>min_coins(coins, amount)</code>: the fewest coins (unlimited supply of each) that sum to <code>amount</code>, or <code>-1</code> if impossible. Amount 0 needs 0 coins.`,
      starter: R`def min_coins(coins, amount):
    pass
`,
      tests: [
        ['min_coins([1, 3, 4], 6) == 2', 'greedy fails here'], ['min_coins([2], 3) == -1', 'impossible'], ['min_coins([1], 0) == 0', 'zero amount'],
        ['min_coins([1, 2, 5], 11) == 3', '5+5+1'], ['min_coins([186, 419, 83, 408], 6249) == 20', 'bigger amount'],
      ],
      hints: [R`Table <code>best[0..amount]</code>, <code>best[0] = 0</code>, others infinity.`, R`<code>best[a] = min(best[a - c] + 1)</code> over coins <code>c &lt;= a</code>.`],
      sol: R`def min_coins(coins, amount):
    INF = float("inf")
    best = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and best[a - c] + 1 < best[a]:
                best[a] = best[a - c] + 1
    return best[amount] if best[amount] != INF else -1`,
    }),
    B.ex({
      id: 'dp-lcs', title: 'lcs_length',
      prompt: R`The <b>longest common subsequence</b> of two strings keeps characters in order but not necessarily adjacent: <code>"ABCDE"</code> and <code>"ACE"</code> share <code>"ACE"</code> (3). Write <code>lcs_length(a, b)</code>. Table <code>t[i][j]</code> = LCS length of the first i chars of a and first j of b: if the last characters match it is <code>t[i-1][j-1] + 1</code>, otherwise <code>max(t[i-1][j], t[i][j-1])</code>.`,
      starter: R`def lcs_length(a, b):
    pass
`,
      tests: [
        ['lcs_length("abcde", "ace") == 3', 'abcde / ace'], ['lcs_length("abc", "def") == 0', 'nothing shared'], ['lcs_length("", "x") == 0', 'empty'],
        ['lcs_length("AGGTAB", "GXTXAYB") == 4', 'GTAB'], ['lcs_length("same", "same") == 4', 'identical'],
      ],
      hints: [R`Make <code>t</code> with <code>len(a)+1</code> rows and <code>len(b)+1</code> columns of zeros; the zero row and column are the "empty prefix" base cases.`],
      sol: R`def lcs_length(a, b):
    t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                t[i][j] = t[i - 1][j - 1] + 1
            else:
                t[i][j] = max(t[i - 1][j], t[i][j - 1])
    return t[len(a)][len(b)]`,
    }),
    B.ex({
      id: 'dp-subsets', title: 'subsets (backtracking)',
      prompt: R`Write <code>subsets(items)</code> returning a list of ALL subsets (each a list; any order). For 3 items there are 8, for n items 2ⁿ. Use choose / explore / un-choose.`,
      starter: R`def subsets(items):
    pass
`,
      tests: [
        ['sorted(sorted(s) for s in subsets([1, 2, 3])) == sorted([[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]])', 'all 8 subsets of 3 items'],
        ['subsets([]) == [[]]', 'the empty set has one subset: itself'], ['len(subsets(list(range(10)))) == 1024', '2^10 subsets'], ['len(set(tuple(s) for s in subsets(list(range(6))))) == 64', 'no duplicates'],
      ],
      hints: [R`Recursive helper with an index <code>i</code>: at each item either skip it or take it. At <code>i == len(items)</code> save a COPY (<code>chosen[:]</code>) of the current choice. Why a copy? (Lesson 8.)`],
      sol: R`def subsets(items):
    out, chosen = [], []
    def explore(i):
        if i == len(items):
            out.append(chosen[:])
            return
        explore(i + 1)
        chosen.append(items[i])
        explore(i + 1)
        chosen.pop()
    explore(0)
    return out`,
    }),
    B.ex({
      id: 'dp-queens', title: 'n_queens_count',
      prompt: R`Place n chess queens on an n×n board so that none attack each other (same row, column or diagonal). Write <code>n_queens_count(n)</code>: how many distinct solutions exist? Place one queen per row, trying each column; <b>reject early</b> when a column or diagonal is taken (that is the pruning). Known counts: n=4 → 2, n=6 → 4, n=8 → 92.`,
      starter: R`def n_queens_count(n):
    pass
`,
      tests: [
        ['n_queens_count(1) == 1', 'n=1'], ['n_queens_count(2) == 0 and n_queens_count(3) == 0', 'no solutions for 2 and 3'], ['n_queens_count(4) == 2', 'n=4'],
        ['n_queens_count(6) == 4', 'n=6'], ['n_queens_count(8) == 92', 'n=8'],
      ],
      hints: [R`Track used columns and used diagonals in sets. Cells on the same "/" diagonal share <code>row + col</code>; on the same "\\" diagonal share <code>row - col</code>.`, R`Recursive <code>place(row)</code>: if row == n, count one. Else for each col: if safe, add to the sets, recurse, remove from the sets.`],
      sol: R`def n_queens_count(n):
    cols, d1, d2 = set(), set(), set()
    def place(row):
        if row == n:
            return 1
        total = 0
        for col in range(n):
            if col in cols or row + col in d1 or row - col in d2:
                continue
            cols.add(col); d1.add(row + col); d2.add(row - col)
            total += place(row + 1)
            cols.remove(col); d1.remove(row + col); d2.remove(row - col)
        return total
    return place(0)`,
    }),
    B.recall('dp-r1', R`What two properties tell you a problem suits dynamic programming?`, R`Optimal substructure (the answer is built from answers to smaller versions) and overlapping sub-problems (the same smaller questions recur), so storing each answer once avoids repeated work.`),
    B.recall('dp-r2', R`Describe backtracking in three words, and say where the speed-up comes from.`, R`Choose, explore, un-choose. The speed-up comes from pruning: abandoning a partial solution as soon as it violates a constraint, which skips every arrangement that would have extended it.`),
  ],
});
