/* Code-Tippen: Sprachen, Schnipsel (alle selbst geschrieben und mit Compiler oder Parser geprüft), schlanker Syntax-Highlighter, Spezial-Übungen.
   CK.codeLangs            [{id, name, alias}]
   CK.codeBlocks[id]       {leicht:[…], mittel:[…], schwer:[…]}, Einrückung immer mit Leerzeichen, nur ASCII
   CK.codeTokens(id, txt)  je Zeichen eine Klasse: k Schlüsselwort, s Text, c Kommentar, n Zahl, f Funktion/Attribut, t Typ, v Variable, '' sonst
   CK.codeDrill(id)        {name, how, mask(txt) → je Zeichen true = muss getippt werden} */
{
  const { T } = CK, W = s => new Set(s.split(' ')), raw = String.raw;
  const STR = '"(?:\\\\[^]|[^"\\\\\\n])*"', CHR = "'(?:\\\\[^]|[^'\\\\\\n])*'", TICK = '`(?:\\\\[^]|[^`\\\\])*`', NUM = '\\b(?:0[xX][\\da-fA-F_]+|\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)(?:[uUlLfFdm]\\b)?', SL = '//.*|/\\*[^]*?\\*/', HASH = '#.*';
  // [id, Name, Suchwörter, Kommentar, Texte, Schlüsselwörter, Extras]
  const L = [
    ['python', 'Python', 'py', HASH, `[fr]?${STR}|[fr]?${CHR}`, 'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None not or pass raise return self True try while with yield', { v: '@[\\w.]+' }],
    ['js', 'JavaScript', 'js node ecmascript', SL, `${STR}|${CHR}|${TICK}|/\\^.*?\\$/`, 'async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield', { v: '#\\w+' }],
    ['ts', 'TypeScript', 'ts', SL, `${STR}|${CHR}|${TICK}`, 'any as async await boolean break case catch class const constructor continue default else enum export extends false finally for from function get if implements import in infer instanceof interface is keyof let never new null number object of private public readonly return static string switch this throw true try type typeof undefined unknown var void while'],
    ['java', 'Java', 'jdk', SL, `${STR}|${CHR}`, 'abstract boolean break case catch char class continue default do double else enum extends false final finally float for if implements import instanceof int interface long new null package private protected public record return static super switch this throw throws true try var void while', { v: '@\\w+' }],
    ['c', 'C', 'ansi', SL, `${STR}|${CHR}|<[\\w./]+\\.h>`, 'break case char const continue default do double else enum extern float for if int long NULL return short signed sizeof static struct switch typedef unsigned void while', { v: '#\\w+' }],
    ['cpp', 'C++', 'cpp cplusplus', SL, `${STR}|${CHR}|<(?:iostream|vector|string)>`, 'auto bool break case catch char class const continue default delete do double else enum explicit false float for friend if inline int long namespace new noexcept nullptr operator private protected public return short static struct switch template this throw true try typename unsigned using virtual void while', { v: '#\\w+' }],
    ['cs', 'C#', 'csharp cs unity dotnet', SL, `\\$?${STR}|${CHR}`, 'abstract as async await base bool break case catch class const continue decimal default do double else enum event false float for foreach get if in int interface internal is namespace new null object out override private protected public readonly ref return sealed set static string struct switch this throw true try typeof using var virtual void while'],
    ['go', 'Go', 'golang', SL, `${STR}|${CHR}|${TICK}`, 'any bool break case chan comparable const continue default defer else error false for func go if import int interface make map nil package range return select string struct switch true type var'],
    ['rust', 'Rust', 'rs', SL, `${STR}|'(?:\\\\.|[^'\\\\])'`, 'as async await break const continue crate dyn else enum false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while i32 i64 u32 u64 f32 f64 str usize bool', { v: "'\\w+\\b|#\\[[^\\]]*\\]", f: '\\w+!(?=[(\\[{])' }],
    ['php', 'PHP', 'laravel', `${SL}|#(?!\\[).*`, `${STR}|${CHR}`, 'array as break case catch class const continue default echo else elseif enum exit extends false final fn for foreach function if implements int interface match namespace new null private protected public readonly return self static string switch this throw true try use while', { v: '\\$\\w+', k: '<\\?php' }],
    ['ruby', 'Ruby', 'rb rails', HASH, `${STR}|${CHR}`, 'abort alias and begin break case class def defined do else elsif end ensure extend false for if in include loop module next nil not or puts raise redo require rescue return self super then true unless until warn when while yield attr_reader', { v: '@{1,2}\\w+|:\\w+\\b', s: '/\\\\A.*?/(?=\\])', f: '\\w+[!?](?=\\()' }],
    ['swift', 'Swift', 'ios apple', SL, STR, 'any as async await break case catch class continue default defer do else enum extension false final for func guard if import in init inout is let mutating nil override private protocol public return self some static struct super switch throw throws true try var weak where while', { v: '@\\w+|\\$\\d' }],
    ['kotlin', 'Kotlin', 'kt android', SL, `"(?:\\\\.|\\$\\{[^}]*\\}|[^"\\\\\\n])*"|${CHR}`, 'as break by catch class companion continue data do else enum false finally for fun if import in inline interface internal is it lateinit null object open operator out override package private protected public return sealed super this throw true try until val var when while', { v: '@\\w+' }],
    ['html', 'HTML', 'web markup'],
    ['css', 'CSS', 'web style'],
    ['sql', 'SQL', 'datenbank database sqlite mysql postgres', '--.*', CHR, 'ALL AND AS ASC AVG BETWEEN BY CASE COALESCE COUNT CREATE DATE DECIMAL DEFAULT DELETE DESC DISTINCT ELSE END EXISTS FROM GROUP HAVING IN INDEX INNER INSERT INTEGER INTO IS JOIN KEY LEFT LIKE LIMIT MAX MIN NOT NULL ON OR ORDER OVER PARTITION PRIMARY RECURSIVE ROW_NUMBER SELECT SET SUM TABLE THEN UNION UNIQUE UPDATE VALUES VARCHAR WHEN WHERE WITH', { nofn: 1 }],
    ['luau', 'Luau (Roblox)', 'roblox studio lua rbx', '--\\[\\[[^]*?\\]\\]|--.*', `${STR}|${CHR}|${TICK}`, 'and break continue do else elseif end export false for function if in local nil not or repeat return self then true type typeof until while', { t: '\\b(?:game|workspace|script|task|math|string|table)\\b' }],
    ['lua', 'Lua', 'love2d', '--\\[\\[[^]*?\\]\\]|--.*', `${STR}|${CHR}`, 'and break do else elseif end false for function goto if in local nil not or repeat return self then true until while', { t: '\\b(?:love|math|string|table|coroutine|io)\\b' }],
    ['bash', 'Bash', 'shell sh linux terminal zsh', HASH, `${STR}|${CHR}`, 'case declare do done echo elif else esac exit export fi for function if in local read return set shift then until while', { v: '\\$(?:\\{[^}]*\\}|(?:\\w+|[#@*?]))', cSpace: 1, nofn: 1 }],
    ['json', 'JSON', 'daten data config'],
    ['dart', 'Dart', 'flutter', SL, `${STR}|'(?:\\\\.|\\$\\{[^}]*\\}|[^'\\\\\\n])*'`, 'as async await break case catch class const continue default else enum extends extension false final finally for get if implements import in int double is late mixin new null on required return sealed static super switch this throw true try var void while with yield', { v: '@\\w+' }],
    ['r', 'R', 'statistik statistics rstudio', HASH, `${STR}|${CHR}|${TICK}`, 'break else FALSE for function if in library next NULL repeat return TRUE while NA', { v: '%[^%\\s]*%|<-' }],
    ['yaml', 'YAML', 'yml docker config github'],
    ['gdscript', 'GDScript (Godot)', 'godot gd', HASH, `${STR}|${CHR}`, 'and as await break class class_name const continue elif else enum extends false for func if in is match not null or pass return self signal static true var void when while', { v: '@\\w+|\\$\\w+' }]
  ];
  const RULES = { // eigene Regeln, Reihenfolge entscheidet
    css: [['c', '/\\*[^]*?\\*/'], ['s', `${STR}|${CHR}`], ['k', '@[\\w-]+'], ['v', '--[\\w-]+'], ['n', '#[\\da-fA-F]{3,8}\\b(?=[;, )])|-?\\b\\d*\\.?\\d+(?:[a-z]+\\b|%)?'], ['t', '[.#][a-zA-Z][\\w-]*|::?[a-z-]+(?![^{}]*;)'], ['f', '[\\w-]+(?=\\()|[a-z-]+(?=:\\s)'], ['', '[\\w-]+']],
    json: [['f', `${STR}(?=\\s*:)`], ['s', STR], ['n', `-?${NUM}`], ['k', '\\b(?:true|false|null)\\b']],
    yaml: [['s', `${STR}|${CHR}`], ['c', '#.*'], ['f', '[\\w.<-]+(?=:(?:\\s|$))'], ['v', '[&*]\\w+|\\$\\{\\{[^}]*\\}\\}'], ['k', '\\b(?:true|false|null)\\b|- |\\|$'], ['n', `(?:${NUM})(?=[\\s,}\\]]|$)`], ['', '[\\w./@-]+']],
    html: [['c', '<!--[^]*?-->'], ['k', '<!?/?[a-zA-Z][\\w]*|/?>'], ['s', STR], ['n', '&\\w+;'], ['f', '[\\w:-]+(?==")'], ['', '[\\w-]+']]
  };
  const cfg = {}, rx = {};
  for (const [id, , , c, s, k, x = {}] of L) {
    cfg[id] = { kw: k && W(k), x };
    const r = RULES[id] || [...(x.s ? [['s', x.s]] : []), ...(x.v && !x.cSpace ? [['v', x.v]] : []), ['c', c], ['s', s], ...(x.v && x.cSpace ? [['v', x.v]] : []), ...(x.k ? [['k', x.k]] : []), ...(x.f ? [['f', x.f]] : []), ...(x.t ? [['t', x.t]] : []), ['n', NUM], ['w', '[A-Za-z_]\\w*']];
    rx[id] = { re: new RegExp(r.map(a => `(${a[1]})`).join('|'), 'gm'), cls: r.map(a => a[0]) };
  }
  // Achtung bei Farbkommentaren wie „#“ mitten im Wort (Bash: $#, ${0##*/}): zählt nur nach Leerraum als Kommentar.
  const tokens = (id, txt) => {
    const out = new Array(txt.length).fill(''), R = rx[id], C = cfg[id]; if (!R) return out;
    let m; R.re.lastIndex = 0;
    while ((m = R.re.exec(txt))) {
      if (!m[0]) { R.re.lastIndex++; continue; }
      let cl = R.cls[m.slice(1).findIndex(g => g !== undefined)]; const a = m.index, b = a + m[0].length;
      if (cl === 'c' && C.x.cSpace && a && !/\s/.test(txt[a - 1])) { R.re.lastIndex = a + 1; continue; }
      if (cl === 'w') cl = C.kw.has(m[0]) ? 'k' : /^ ?[(]/.test(txt.slice(b, b + 2)) && !C.x.nofn && txt[b] === '(' ? 'f' : /^[A-Z]/.test(m[0]) ? 't' : '';
      out.fill(cl, a, b);
    }
    return out;
  };

  /* ---------- Spezial-Übungen: nur ein Teil des Textes wird getippt, der Rest läuft von selbst mit ---------- */
  const byChar = re => txt => [...txt].map(c => re.test(c));
  const indent = txt => { let start = true, word = false; return [...txt].map(c => { if (c === '\n') { start = true; word = false; return true; } if (start && c === ' ') return true; if (start) { start = false; word = true; } if (word && !/[\w.@$<&*"-]/.test(c)) word = false; return word; }); };
  const D = {
    indent: { name: T('Nur Einrückungen', 'Indentation only'), how: T('Tipp nur die Leerzeichen am Zeilenanfang, das erste Wort und Enter. Der Rest füllt sich selbst.', 'Type only the leading spaces, the first word and Enter. The rest fills itself in.'), mask: indent },
    pointer: { name: T('Klammern und Zeiger', 'Brackets and pointers'), how: T('Tipp nur Klammern, Sternchen, &, Pfeile, Doppelpunkte und Semikolons.', 'Type only brackets, asterisks, &, arrows, colons and semicolons.'), mask: byChar(/[{}()[\]<>*&:;=-]/) },
    caps: { name: T('Großschreibung', 'Capitals'), how: T('Tipp nur die SQL-Wörter, alle in Großbuchstaben.', 'Type only the SQL keywords, all in capitals.'), mask: txt => { const t = tokens('sql', txt); return [...txt].map((c, i) => t[i] === 'k' || (c === ' ' && t[i - 1] === 'k' && t[i + 1] === 'k')); } },
    tags: { name: T('Nur Tags', 'Tags only'), how: T('Tipp nur die Tags mit ihren Attributen. Der Text dazwischen füllt sich selbst.', 'Type only the tags with their attributes. The text in between fills itself in.'), mask: txt => { let on = false; return [...txt].map(c => { if (c === '<') on = true; const r = on && c !== '\n'; if (c === '>') on = false; return r; }); } },
    signs: { name: T('Nur Sonderzeichen', 'Symbols only'), how: T('Tipp nur die Sonderzeichen. Wörter, Zahlen und Leerzeichen füllen sich selbst.', 'Type only the symbols. Words, numbers and spaces fill themselves in.'), mask: byChar(/[^\w\s]/) }
  };
  const DRILL = { python: 'indent', gdscript: 'indent', yaml: 'indent', c: 'pointer', cpp: 'pointer', rust: 'pointer', sql: 'caps', html: 'tags' };

  CK.codeLangs = L.map(([id, name, alias]) => ({ id, name, alias }));
  CK.codeTokens = tokens;
  CK.codeDrill = id => D[DRILL[id] || 'signs'];
  CK.codeBlocks = {
    python: {
      leicht: [
raw`name = input("What is your name? ")
if name:
    print(f"Hello, {name}!")
else:
    print("Hello, stranger!")`,
raw`total = 0
for number in range(1, 11):
    total += number
print("Sum:", total)`,
raw`fruits = ["apple", "pear", "plum"]
for i, fruit in enumerate(fruits):
    print(i, fruit.upper())`
      ],
      mittel: [
raw`def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True


print([n for n in range(50) if is_prime(n)])`,
raw`import random

secret = random.randint(1, 100)
tries = 0
while True:
    guess = int(input("Your guess: "))
    tries += 1
    if guess == secret:
        break
    print("Too low" if guess < secret else "Too high")
print(f"Solved in {tries} tries")`,
raw`def count_words(path):
    counts = {}
    with open(path, encoding="utf-8") as file:
        for line in file:
            for word in line.lower().split():
                counts[word] = counts.get(word, 0) + 1
    return sorted(counts.items(), key=lambda x: -x[1])`
      ],
      schwer: [
raw`from dataclasses import dataclass, field


@dataclass
class Inventory:
    size: int = 20
    items: dict[str, int] = field(default_factory=dict)

    def add(self, name: str, amount: int = 1) -> bool:
        if name not in self.items and len(self.items) >= self.size:
            return False
        self.items[name] = self.items.get(name, 0) + amount
        return True

    def __len__(self) -> int:
        return sum(self.items.values())`,
raw`import functools
import time


def retry(times=3, delay=0.5):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except OSError as error:
                    if attempt == times:
                        raise
                    print(f"Attempt {attempt} failed: {error}")
                    time.sleep(delay * 2 ** attempt)
        return wrapper
    return decorator`,
raw`from heapq import heappop, heappush


def shortest_path(graph, start, goal):
    queue = [(0, start, [start])]
    seen = set()
    while queue:
        cost, node, path = heappop(queue)
        if node == goal:
            return cost, path
        if node in seen:
            continue
        seen.add(node)
        for neighbor, weight in graph[node].items():
            if neighbor not in seen:
                heappush(queue, (cost + weight, neighbor, path + [neighbor]))
    return None`
      ]
    },
    js: {
      leicht: [
raw`const names = ["Mia", "Ben", "Lea"];
for (const name of names) {
  console.log("Hello " + name);
}`,
raw`function double(n) {
  return n * 2;
}

console.log([1, 2, 3].map(double));`,
raw`const button = document.querySelector("#start");
button.addEventListener("click", () => {
  button.textContent = "Running";
  button.disabled = true;
});`
      ],
      mittel: [
raw`function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}`,
`async function loadUser(id) {
  const response = await fetch(\`/api/users/\${id}\`);
  if (!response.ok) {
    throw new Error(\`Status \${response.status}\`);
  }
  const { name, score = 0 } = await response.json();
  return { id, name, score };
}`,
raw`const debounce = (fn, wait = 200) => {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
};

window.addEventListener("resize", debounce(draw));`
      ],
      schwer: [
raw`class Emitter {
  #handlers = new Map();

  on(type, handler) {
    const list = this.#handlers.get(type) ?? [];
    this.#handlers.set(type, [...list, handler]);
    return () => this.off(type, handler);
  }

  off(type, handler) {
    const list = this.#handlers.get(type) ?? [];
    this.#handlers.set(type, list.filter((h) => h !== handler));
  }

  emit(type, ...args) {
    this.#handlers.get(type)?.forEach((h) => h(...args));
  }
}`,
`const stats = players
  .filter(({ active, score }) => active && score > 0)
  .sort((a, b) => b.score - a.score)
  .reduce((acc, { team, score }) => {
    acc[team] ??= { total: 0, count: 0 };
    acc[team].total += score;
    acc[team].count++;
    return acc;
  }, {});

for (const [team, { total, count }] of Object.entries(stats)) {
  console.log(\`\${team}: \${(total / count).toFixed(1)}\`);
}`,
raw`const parse = (line) => {
  const match = /^(\w+)\s*=\s*"([^"]*)"$/.exec(line.trim());
  return match ? { key: match[1], value: match[2] } : null;
};

function* walk(tree, depth = 0) {
  yield { name: tree.name, depth };
  for (const child of tree.children ?? []) {
    yield* walk(child, depth + 1);
  }
}

for (const { name, depth } of walk(root)) {
  console.log("  ".repeat(depth) + name);
}`
      ]
    },
    ts: {
      leicht: [
raw`interface Player {
  name: string;
  score: number;
}

const player: Player = { name: "Mia", score: 0 };`,
raw`function add(a: number, b: number): number {
  return a + b;
}

const sum: number = add(2, 3);`,
raw`type Direction = "up" | "down" | "left" | "right";

let heading: Direction = "up";
const steps: Direction[] = [heading, "left"];`
      ],
      mittel: [
raw`enum Status {
  Open = "open",
  Done = "done",
}

interface Task {
  readonly id: number;
  title: string;
  status: Status;
}

const isOpen = (task: Task): boolean => task.status === Status.Open;`,
raw`function groupBy<T>(items: T[], key: (item: T) => string) {
  const groups: Record<string, T[]> = {};
  for (const item of items) {
    (groups[key(item)] ??= []).push(item);
  }
  return groups;
}`,
raw`type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rect"; width: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "rect":
      return shape.width * shape.height;
  }
}`
      ],
      schwer: [
raw`type Listener<T> = (value: T, previous: T) => void;

class Store<T extends object> {
  private listeners = new Set<Listener<T>>();

  constructor(private state: T) {}

  get value(): Readonly<T> {
    return this.state;
  }

  update(patch: Partial<T>): void {
    const previous = this.state;
    this.state = { ...previous, ...patch };
    this.listeners.forEach((fn) => fn(this.state, previous));
  }

  subscribe(fn: Listener<T>): () => void {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }
}`,
raw`type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

async function attempt<T>(job: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, value: await job() };
  } catch (cause) {
    const error = cause instanceof Error ? cause : new Error(String(cause));
    return { ok: false, error };
  }
}`,
`type Getters<T> = {
  [K in keyof T & string as \`get\${Capitalize<K>}\`]: () => T[K];
};

function getters<T extends Record<string, unknown>>(source: T): Getters<T> {
  const result: Record<string, () => unknown> = {};
  for (const key of Object.keys(source)) {
    const name = \`get\${key[0].toUpperCase()}\${key.slice(1)}\`;
    result[name] = () => source[key];
  }
  return result as Getters<T>;
}`
      ]
    },
    java: {
      leicht: [
raw`public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, world!");
    }
}`,
raw`int sum = 0;
for (int i = 1; i <= 10; i++) {
    sum += i;
}
System.out.println("Sum: " + sum);`,
raw`String word = "keyboard";
if (word.length() > 5) {
    System.out.println(word.toUpperCase());
}`
      ],
      mittel: [
raw`public static boolean isPalindrome(String text) {
    int left = 0;
    int right = text.length() - 1;
    while (left < right) {
        if (text.charAt(left++) != text.charAt(right--)) {
            return false;
        }
    }
    return true;
}`,
raw`Map<String, Integer> counts = new HashMap<>();
for (String word : text.split("\\s+")) {
    counts.merge(word.toLowerCase(), 1, Integer::sum);
}
counts.forEach((word, n) -> System.out.println(word + ": " + n));`,
raw`public record Point(double x, double y) {
    public Point {
        if (Double.isNaN(x) || Double.isNaN(y)) {
            throw new IllegalArgumentException("Not a number");
        }
    }

    public double distanceTo(Point other) {
        return Math.hypot(x - other.x, y - other.y);
    }
}`
      ],
      schwer: [
raw`public class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    public LruCache(int capacity) {
        super(16, 0.75f, true);
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;
    }
}`,
raw`List<String> top = players.stream()
    .filter(p -> p.score() >= 100)
    .sorted(Comparator.comparingInt(Player::score).reversed())
    .limit(10)
    .map(p -> String.format("%-12s %5d", p.name(), p.score()))
    .toList();

try (var writer = Files.newBufferedWriter(Path.of("top.txt"))) {
    for (String line : top) {
        writer.write(line);
        writer.newLine();
    }
} catch (IOException e) {
    System.err.println("Could not save: " + e.getMessage());
}`,
raw`public final class Counter {
    private final AtomicInteger value = new AtomicInteger();

    public int run(int threads) throws InterruptedException {
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        for (int i = 0; i < threads; i++) {
            pool.submit(() -> {
                for (int n = 0; n < 1000; n++) {
                    value.incrementAndGet();
                }
            });
        }
        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);
        return value.get();
    }
}`
      ]
    },
    c: {
      leicht: [
raw`#include <stdio.h>

int main(void) {
    printf("Hello, world!\n");
    return 0;
}`,
raw`int max(int a, int b) {
    if (a > b) {
        return a;
    }
    return b;
}`,
raw`int numbers[5] = {3, 1, 4, 1, 5};
int sum = 0;
for (int i = 0; i < 5; i++) {
    sum += numbers[i];
}`
      ],
      mittel: [
raw`void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

void bubble_sort(int *list, int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (list[j] > list[j + 1]) {
                swap(&list[j], &list[j + 1]);
            }
        }
    }
}`,
raw`size_t count_char(const char *text, char wanted) {
    size_t count = 0;
    while (*text != '\0') {
        if (*text++ == wanted) {
            count++;
        }
    }
    return count;
}`,
raw`typedef struct {
    char name[32];
    int health;
} Player;

void hit(Player *player, int damage) {
    player->health -= damage;
    if (player->health < 0) {
        player->health = 0;
    }
    printf("%s: %d HP\n", player->name, player->health);
}`
      ],
      schwer: [
raw`typedef struct Node {
    int value;
    struct Node *next;
} Node;

Node *push(Node *head, int value) {
    Node *node = malloc(sizeof(*node));
    if (node == NULL) {
        return head;
    }
    node->value = value;
    node->next = head;
    return node;
}

void free_list(Node *head) {
    while (head != NULL) {
        Node *next = head->next;
        free(head);
        head = next;
    }
}`,
raw`#define MAX_LINE 256

int load_scores(const char *path, int *scores, int limit) {
    FILE *file = fopen(path, "r");
    if (!file) {
        perror("fopen");
        return -1;
    }
    char line[MAX_LINE];
    int count = 0;
    while (count < limit && fgets(line, sizeof(line), file)) {
        if (sscanf(line, "%d", &scores[count]) == 1) {
            count++;
        }
    }
    fclose(file);
    return count;
}`,
raw`static int compare(const void *a, const void *b) {
    const int x = *(const int *)a;
    const int y = *(const int *)b;
    return (x > y) - (x < y);
}

uint32_t hash(const unsigned char *data, size_t length) {
    uint32_t value = 0x811c9dc5u;
    for (size_t i = 0; i < length; i++) {
        value ^= data[i];
        value *= 0x01000193u;
    }
    return value ^ (value >> 16);
}`
      ]
    },
    cpp: {
      leicht: [
raw`#include <iostream>

int main() {
    std::cout << "Hello, world!" << std::endl;
    return 0;
}`,
raw`std::string name;
std::cout << "Name: ";
std::cin >> name;
std::cout << "Hi, " << name << "!\n";`,
raw`std::vector<int> numbers = {4, 8, 15, 16};
int sum = 0;
for (int n : numbers) {
    sum += n;
}`
      ],
      mittel: [
raw`class Timer {
public:
    void start() { begin = clock::now(); }

    double seconds() const {
        std::chrono::duration<double> d = clock::now() - begin;
        return d.count();
    }

private:
    using clock = std::chrono::steady_clock;
    clock::time_point begin = clock::now();
};`,
raw`template <typename T>
T clamp_value(const T& value, const T& low, const T& high) {
    if (value < low) return low;
    if (high < value) return high;
    return value;
}

auto speed = clamp_value<double>(12.5, 0.0, 10.0);`,
raw`std::map<std::string, int> count_words(std::istream& in) {
    std::map<std::string, int> counts;
    std::string word;
    while (in >> word) {
        ++counts[word];
    }
    return counts;
}`
      ],
      schwer: [
raw`class Buffer {
public:
    explicit Buffer(std::size_t size)
        : data(std::make_unique<char[]>(size)), length(size) {}

    Buffer(Buffer&& other) noexcept
        : data(std::move(other.data)),
          length(std::exchange(other.length, 0)) {}

    char& operator[](std::size_t i) { return data[i]; }
    std::size_t size() const { return length; }

private:
    std::unique_ptr<char[]> data;
    std::size_t length;
};`,
raw`template <typename T>
class Stack {
    struct Node {
        T value;
        Node* next;
    };
    Node* head = nullptr;

public:
    void push(T value) { head = new Node{std::move(value), head}; }

    bool pop(T& out) {
        if (!head) return false;
        Node* old = head;
        out = std::move(old->value);
        head = old->next;
        delete old;
        return true;
    }

    ~Stack() {
        for (T t; pop(t);) {}
    }
};`,
raw`std::vector<Player*> ranking(std::vector<Player>& players) {
    std::vector<Player*> result;
    for (auto& player : players) {
        if (player.score > 0) result.push_back(&player);
    }
    std::sort(result.begin(), result.end(),
              [](const Player* a, const Player* b) {
                  return a->score != b->score ? a->score > b->score
                                              : a->name < b->name;
              });
    return result;
}`
      ]
    },
    cs: {
      leicht: [
raw`Console.Write("Your name: ");
string? name = Console.ReadLine();
Console.WriteLine($"Hello, {name}!");`,
raw`int[] numbers = { 3, 7, 11 };
foreach (int n in numbers)
{
    Console.WriteLine(n * 2);
}`,
raw`public class Coin
{
    public int Value { get; set; } = 10;
}`
      ],
      mittel: [
raw`public class Player
{
    public string Name { get; }
    public int Health { get; private set; } = 100;

    public Player(string name) => Name = name;

    public void TakeDamage(int amount)
    {
        Health = Math.Max(0, Health - amount);
    }
}`,
raw`var winners = players
    .Where(p => p.Score >= 50)
    .OrderByDescending(p => p.Score)
    .Select(p => $"{p.Name}: {p.Score}")
    .ToList();

winners.ForEach(Console.WriteLine);`,
raw`public static string Grade(int points) => points switch
{
    >= 90 => "A",
    >= 75 => "B",
    >= 60 => "C",
    < 0 => throw new ArgumentOutOfRangeException(nameof(points)),
    _ => "F",
};`
      ],
      schwer: [
raw`using UnityEngine;

[RequireComponent(typeof(Rigidbody))]
public class PlayerMovement : MonoBehaviour
{
    [SerializeField] private float speed = 6f;
    [SerializeField] private float jumpForce = 5f;
    private Rigidbody body;
    private bool grounded;

    private void Awake() => body = GetComponent<Rigidbody>();

    private void Update()
    {
        if (grounded && Input.GetKeyDown(KeyCode.Space))
        {
            body.AddForce(Vector3.up * jumpForce, ForceMode.Impulse);
            grounded = false;
        }
    }

    private void OnCollisionEnter(Collision other) => grounded = true;
}`,
raw`public async Task<T?> GetAsync<T>(string url, CancellationToken token)
{
    using var response = await client.GetAsync(url, token);
    if (!response.IsSuccessStatusCode)
    {
        logger.LogWarning("Request failed: {Code}", response.StatusCode);
        return default;
    }
    await using var stream = await response.Content.ReadAsStreamAsync(token);
    return await JsonSerializer.DeserializeAsync<T>(stream, options, token);
}`,
raw`public sealed class EventBus
{
    private readonly Dictionary<Type, List<Delegate>> handlers = new();

    public void Subscribe<TEvent>(Action<TEvent> handler)
    {
        if (!handlers.TryGetValue(typeof(TEvent), out var list))
        {
            handlers[typeof(TEvent)] = list = new List<Delegate>();
        }
        list.Add(handler);
    }

    public void Publish<TEvent>(TEvent message)
    {
        if (!handlers.TryGetValue(typeof(TEvent), out var list)) return;
        foreach (var handler in list.OfType<Action<TEvent>>())
        {
            handler(message);
        }
    }
}`
      ]
    },
    go: {
      leicht: [
raw`package main

import "fmt"

func main() {
    fmt.Println("Hello, world!")
}`,
raw`numbers := []int{2, 4, 6}
sum := 0
for _, n := range numbers {
    sum += n
}
fmt.Println(sum)`,
raw`func greet(name string) string {
    if name == "" {
        name = "stranger"
    }
    return "Hello, " + name
}`
      ],
      mittel: [
raw`type Stack struct {
    items []string
}

func (s *Stack) Push(item string) {
    s.items = append(s.items, item)
}

func (s *Stack) Pop() (string, bool) {
    if len(s.items) == 0 {
        return "", false
    }
    last := s.items[len(s.items)-1]
    s.items = s.items[:len(s.items)-1]
    return last, true
}`,
raw`func readLines(path string) ([]string, error) {
    data, err := os.ReadFile(path)
    if err != nil {
        return nil, fmt.Errorf("read %s: %w", path, err)
    }
    return strings.Split(string(data), "\n"), nil
}`,
raw`func handler(w http.ResponseWriter, r *http.Request) {
    name := r.URL.Query().Get("name")
    if name == "" {
        http.Error(w, "missing name", http.StatusBadRequest)
        return
    }
    fmt.Fprintf(w, "Hello, %s!\n", name)
}`
      ],
      schwer: [
raw`func worker(id int, jobs <-chan int, results chan<- int) {
    for n := range jobs {
        fmt.Printf("worker %d got %d\n", id, n)
        results <- n * n
    }
}

func squares(numbers []int) int {
    jobs := make(chan int, len(numbers))
    results := make(chan int, len(numbers))
    for id := 1; id <= 3; id++ {
        go worker(id, jobs, results)
    }
    for _, n := range numbers {
        jobs <- n
    }
    close(jobs)
    total := 0
    for range numbers {
        total += <-results
    }
    return total
}`,
raw`type Cache[K comparable, V any] struct {
    mu   sync.RWMutex
    data map[K]V
}

func (c *Cache[K, V]) Get(key K, load func(K) (V, error)) (V, error) {
    c.mu.RLock()
    value, ok := c.data[key]
    c.mu.RUnlock()
    if ok {
        return value, nil
    }
    value, err := load(key)
    if err != nil {
        return value, err
    }
    c.mu.Lock()
    defer c.mu.Unlock()
    c.data[key] = value
    return value, nil
}`,
raw`func fetchAll(ctx context.Context, urls []string) error {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()

    errs := make(chan error, len(urls))
    for _, url := range urls {
        go func(url string) {
            errs <- fetch(ctx, url)
        }(url)
    }
    for range urls {
        select {
        case err := <-errs:
            if err != nil {
                return err
            }
        case <-ctx.Done():
            return ctx.Err()
        }
    }
    return nil
}`
      ]
    },
    rust: {
      leicht: [
raw`fn main() {
    let name = "Ferris";
    println!("Hello, {name}!");
}`,
raw`fn square(n: i32) -> i32 {
    n * n
}

fn main() {
    println!("{}", square(7));
}`,
raw`let mut sum = 0;
for n in 1..=10 {
    sum += n;
}
println!("Sum: {}", sum);`
      ],
      mittel: [
raw`enum Shape {
    Circle(f64),
    Rect { width: f64, height: f64 },
}

fn area(shape: &Shape) -> f64 {
    match shape {
        Shape::Circle(r) => std::f64::consts::PI * r * r,
        Shape::Rect { width, height } => width * height,
    }
}`,
raw`fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() {
        a
    } else {
        b
    }
}`,
raw`fn parse_pair(line: &str) -> Option<(String, i32)> {
    let (key, value) = line.split_once('=')?;
    let value = value.trim().parse().ok()?;
    Some((key.trim().to_string(), value))
}`
      ],
      schwer: [
raw`use std::collections::HashMap;

fn count_words(text: &str) -> Vec<(String, usize)> {
    let mut counts: HashMap<String, usize> = HashMap::new();
    for word in text.split_whitespace() {
        *counts.entry(word.to_lowercase()).or_insert(0) += 1;
    }
    let mut list: Vec<_> = counts.into_iter().collect();
    list.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
    list
}`,
raw`use std::fmt;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Vec2 {
    x: f32,
    y: f32,
}

impl std::ops::Add for Vec2 {
    type Output = Self;

    fn add(self, other: Self) -> Self {
        Self { x: self.x + other.x, y: self.y + other.y }
    }
}

impl fmt::Display for Vec2 {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "({:.2}, {:.2})", self.x, self.y)
    }
}`,
raw`use std::sync::{Arc, Mutex};
use std::thread;

fn parallel_sum(numbers: Vec<u64>, parts: usize) -> u64 {
    let total = Arc::new(Mutex::new(0));
    let size = numbers.len().div_ceil(parts).max(1);
    let handles: Vec<_> = numbers
        .chunks(size)
        .map(|chunk| {
            let (chunk, total) = (chunk.to_vec(), Arc::clone(&total));
            thread::spawn(move || {
                *total.lock().unwrap() += chunk.iter().sum::<u64>();
            })
        })
        .collect();
    for handle in handles {
        handle.join().unwrap();
    }
    let result = *total.lock().unwrap();
    result
}`
      ]
    },
    php: {
      leicht: [
raw`<?php
$name = "Mia";
echo "Hello, $name!";`,
raw`<?php
$colors = ["red", "green", "blue"];
foreach ($colors as $color) {
    echo $color . PHP_EOL;
}`,
raw`<?php
function add(int $a, int $b): int
{
    return $a + $b;
}

echo add(2, 3);`
      ],
      mittel: [
raw`<?php
$name = trim($_POST["name"] ?? "");
if ($name === "") {
    http_response_code(400);
    exit("Name is missing");
}
echo "Hi, " . htmlspecialchars($name) . "!";`,
raw`<?php
$scores = ["Mia" => 42, "Ben" => 17, "Lea" => 58];
arsort($scores);
foreach ($scores as $name => $score) {
    printf("%-10s %4d\n", $name, $score);
}`,
raw`<?php
class Counter
{
    private int $value = 0;

    public function increment(int $by = 1): static
    {
        $this->value += $by;
        return $this;
    }

    public function value(): int
    {
        return $this->value;
    }
}`
      ],
      schwer: [
raw`<?php
final class UserRepository
{
    public function __construct(private readonly PDO $db)
    {
    }

    public function find(int $id): ?array
    {
        $query = $this->db->prepare("SELECT * FROM users WHERE id = :id");
        $query->execute(["id" => $id]);
        $row = $query->fetch(PDO::FETCH_ASSOC);
        return $row !== false ? $row : null;
    }
}`,
raw`<?php
enum Level: string
{
    case Info = "info";
    case Error = "error";

    public function label(): string
    {
        return match ($this) {
            self::Info => "Note",
            self::Error => "Problem",
        };
    }
}

$log = fn(Level $level, string $text): string => sprintf(
    "[%s] %s: %s",
    date("H:i:s"),
    $level->label(),
    $text
);`,
raw`<?php
$router = [];
$router["GET"]["/users/(\d+)"] = fn($id) => ["user" => (int) $id];
$router["GET"]["/status"] = fn() => ["ok" => true];

$method = $_SERVER["REQUEST_METHOD"];
$path = parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH);

foreach ($router[$method] ?? [] as $pattern => $action) {
    if (preg_match("#^$pattern$#", $path, $matches)) {
        header("Content-Type: application/json");
        echo json_encode($action(...array_slice($matches, 1)));
        exit;
    }
}
http_response_code(404);`
      ]
    },
    ruby: {
      leicht: [
raw`puts "What is your name?"
name = gets.chomp
puts "Hello, #{name}!"`,
raw`3.times do |i|
  puts "Round #{i + 1}"
end`,
raw`def even?(number)
  number % 2 == 0
end

puts even?(4)`
      ],
      mittel: [
raw`class Player
  attr_reader :name, :score

  def initialize(name)
    @name = name
    @score = 0
  end

  def win!(points = 10)
    @score += points
    self
  end
end`,
raw`scores = { mia: 42, ben: 17, lea: 58 }
scores.sort_by { |_, points| -points }.each_with_index do |(name, points), i|
  puts "#{i + 1}. #{name.capitalize}: #{points}"
end`,
raw`def fizzbuzz(limit)
  (1..limit).map do |n|
    case
    when n % 15 == 0 then "FizzBuzz"
    when n % 5 == 0 then "Buzz"
    when n % 3 == 0 then "Fizz"
    else n
    end
  end
end`
      ],
      schwer: [
raw`module Cacheable
  def self.included(base)
    base.extend(ClassMethods)
  end

  module ClassMethods
    def cache(name)
      original = instance_method(name)
      define_method(name) do |*args|
        @cache ||= {}
        @cache[[name, args]] ||= original.bind(self).call(*args)
      end
    end
  end
end`,
raw`class LinkedList
  include Enumerable

  Node = Struct.new(:value, :next_node)

  def <<(value)
    node = Node.new(value)
    @tail ? @tail.next_node = node : @head = node
    @tail = node
    self
  end

  def each
    return enum_for(:each) unless block_given?

    node = @head
    while node
      yield node.value
      node = node.next_node
    end
  end
end`,
raw`require "json"

def load_config(path, defaults: {})
  data = JSON.parse(File.read(path), symbolize_names: true)
  defaults.merge(data) { |_key, old, new| new.nil? ? old : new }
rescue Errno::ENOENT
  warn "#{path} not found, using defaults"
  defaults
rescue JSON::ParserError => e
  abort "Invalid JSON in #{path}: #{e.message[/\A[^\n]+/]}"
end

config = load_config("app.json", defaults: { port: 3000, debug: false })
puts config.fetch(:port)`
      ]
    },
    swift: {
      leicht: [
raw`let name = "Mia"
print("Hello, \(name)!")`,
raw`let numbers = [3, 8, 12]
for number in numbers {
    print(number * 2)
}`,
raw`func isEven(_ number: Int) -> Bool {
    return number % 2 == 0
}

print(isEven(10))`
      ],
      mittel: [
raw`struct Player {
    let name: String
    var health = 100

    mutating func hit(by damage: Int) {
        health = max(0, health - damage)
    }
}

var hero = Player(name: "Kai")
hero.hit(by: 30)`,
raw`enum Weather {
    case sunny
    case rain(millimeters: Double)
}

func advice(for weather: Weather) -> String {
    switch weather {
    case .sunny:
        return "Take sunglasses"
    case .rain(let amount) where amount > 10:
        return "Stay inside"
    case .rain:
        return "Take an umbrella"
    }
}`,
raw`func readScore(from text: String?) -> Int {
    guard let text = text, let score = Int(text) else {
        return 0
    }
    return score
}

let best = ["12", "x", "40"].map { readScore(from: $0) }.max() ?? 0`
      ],
      schwer: [
raw`import SwiftUI

struct CounterView: View {
    @State private var count = 0

    var body: some View {
        VStack(spacing: 16) {
            Text("Count: \(count)")
                .font(.largeTitle)
                .foregroundColor(count > 9 ? .red : .primary)
            Button("Add one") {
                withAnimation { count += 1 }
            }
            .buttonStyle(.borderedProminent)
        }
        .padding()
    }
}`,
raw`enum LoadError: Error {
    case badStatus(Int)
}

func load<T: Decodable>(_ type: T.Type, from url: URL) async throws -> T {
    let (data, response) = try await URLSession.shared.data(from: url)
    if let http = response as? HTTPURLResponse, http.statusCode != 200 {
        throw LoadError.badStatus(http.statusCode)
    }
    let decoder = JSONDecoder()
    decoder.keyDecodingStrategy = .convertFromSnakeCase
    return try decoder.decode(T.self, from: data)
}`,
raw`protocol Observer: AnyObject {
    func didUpdate(_ value: Int)
}

final class Score {
    private var observers: [ObjectIdentifier: () -> Observer?] = [:]

    var value = 0 {
        didSet {
            guard value != oldValue else { return }
            observers.values.forEach { $0()?.didUpdate(value) }
        }
    }

    func add(_ observer: Observer) {
        observers[ObjectIdentifier(observer)] = { [weak observer] in
            observer
        }
    }
}`
      ]
    },
    kotlin: {
      leicht: [
raw`fun main() {
    val name = "Mia"
    println("Hello, $name!")
}`,
raw`val numbers = listOf(1, 2, 3, 4)
for (n in numbers) {
    println(n * n)
}`,
raw`fun max(a: Int, b: Int): Int {
    return if (a > b) a else b
}`
      ],
      mittel: [
`data class Player(val name: String, var score: Int = 0)

fun main() {
    val players = listOf(Player("Mia", 42), Player("Ben", 17))
    val best = players.maxByOrNull { it.score }
    println("Winner: \${best?.name ?: "nobody"}")
}`,
`fun describe(value: Any?): String = when (value) {
    null -> "nothing"
    is Int -> "number \${value + 1}"
    is String -> "text with \${value.length} letters"
    is Boolean -> if (value) "yes" else "no"
    else -> "unknown"
}`,
raw`fun readScores(path: String): Map<String, Int> =
    File(path).readLines()
        .map { it.split(";") }
        .filter { it.size == 2 }
        .associate { (name, score) -> name to score.toInt() }`
      ],
      schwer: [
raw`sealed class Result<out T> {
    data class Success<T>(val value: T) : Result<T>()
    data class Failure(val error: Throwable) : Result<Nothing>()
}

inline fun <T, R> Result<T>.map(transform: (T) -> R): Result<R> =
    when (this) {
        is Result.Success -> Result.Success(transform(value))
        is Result.Failure -> this
    }

fun <T> Result<T>.getOrElse(fallback: T): T =
    if (this is Result.Success) value else fallback`,
raw`class GameViewModel(private val repo: GameRepository) : ViewModel() {
    private val _state = MutableStateFlow(GameState())
    val state: StateFlow<GameState> = _state.asStateFlow()

    fun load(id: Long) {
        viewModelScope.launch {
            _state.update { it.copy(loading = true) }
            runCatching { repo.fetch(id) }
                .onSuccess { game -> _state.update { it.copy(game = game) } }
                .onFailure { e -> Log.e("Game", "Load failed", e) }
            _state.update { it.copy(loading = false) }
        }
    }
}`,
raw`class Matrix(private val rows: Int, private val cols: Int) {
    private val cells = DoubleArray(rows * cols)

    operator fun get(r: Int, c: Int) = cells[r * cols + c]

    operator fun set(r: Int, c: Int, value: Double) {
        cells[r * cols + c] = value
    }

    operator fun times(other: Matrix): Matrix {
        require(cols == other.rows) { "Sizes do not match" }
        val result = Matrix(rows, other.cols)
        for (r in 0 until rows) for (c in 0 until other.cols) {
            result[r, c] = (0 until cols).sumOf { this[r, it] * other[it, c] }
        }
        return result
    }
}`
      ]
    },
    html: {
      leicht: [
raw`<h1>My website</h1>
<p>Welcome to my first page.</p>
<a href="games.html">To the games</a>`,
raw`<ul>
  <li>Apples</li>
  <li>Bread</li>
  <li>Milk</li>
</ul>`,
raw`<img src="cat.png" alt="A sleeping cat" width="320">
<button type="button">Pet the cat</button>`
      ],
      mittel: [
raw`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Volcano facts</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Volcano facts</h1>
  </body>
</html>`,
raw`<form action="/login" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>
  <label for="password">Password</label>
  <input id="password" name="password" type="password">
  <button type="submit">Log in</button>
</form>`,
raw`<nav aria-label="Main">
  <ul class="menu">
    <li><a href="/" aria-current="page">Home</a></li>
    <li><a href="/shop">Shop</a></li>
    <li><a href="/contact">Contact</a></li>
  </ul>
</nav>`
      ],
      schwer: [
raw`<table class="ranking">
  <caption>Top players</caption>
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col">Score</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Mia</td>
      <td data-score="1280"><strong>1,280</strong></td>
    </tr>
    <tr>
      <td>Ben</td>
      <td data-score="975">975</td>
    </tr>
  </tbody>
</table>`,
raw`<article id="post-42" class="card card--wide">
  <!-- The image loads only when it is visible -->
  <picture>
    <source srcset="lava.webp" type="image/webp">
    <img src="lava.jpg" alt="Glowing lava" loading="lazy">
  </picture>
  <h2><a href="/posts/42?ref=home&amp;page=1">Hot stuff</a></h2>
  <p>Read <em>everything</em> about <abbr title="Mount">Mt.</abbr> Etna.</p>
  <time datetime="2026-05-17">May 17</time>
</article>`,
raw`<dialog id="settings" aria-labelledby="settings-title">
  <h2 id="settings-title">Settings</h2>
  <fieldset>
    <legend>Difficulty</legend>
    <label><input type="radio" name="level" value="1" checked> Easy</label>
    <label><input type="radio" name="level" value="2"> Hard</label>
  </fieldset>
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
    <path d="M4 12l5 5L20 6" fill="none" stroke="currentColor"/>
  </svg>
  <script src="settings.js" defer></script>
</dialog>`
      ]
    },
    css: {
      leicht: [
raw`body {
  margin: 0;
  background: #fff4e0;
  color: #2b1a2e;
}`,
raw`.button {
  padding: 12px 20px;
  border-radius: 10px;
  font-weight: 600;
}`,
raw`a:hover {
  color: tomato;
  text-decoration: underline;
}`
      ],
      mittel: [
raw`.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px 24px;
}

.grid > .wide {
  grid-column: span 2;
}`,
raw`.card {
  position: relative;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s ease-out;
}

.card:hover,
.card:focus-within {
  transform: translateY(-4px) scale(1.02);
}`,
raw`@media (max-width: 600px) {
  .menu {
    flex-direction: column;
    gap: 0;
  }

  .menu a::after {
    content: "";
    display: block;
  }
}`
      ],
      schwer: [
raw`:root {
  --lava: #ff6a3d;
  --rock: hsl(290 20% 18%);
}

.volcano::before {
  content: "";
  position: absolute;
  inset: auto 0 0;
  height: calc(40% + 2rem);
  background: linear-gradient(to top, var(--lava), transparent 80%);
  clip-path: polygon(0 100%, 45% 0, 55% 0, 100% 100%);
}`,
raw`@keyframes erupt {
  0% {
    transform: scale(0.6);
    opacity: 0;
  }
  60% {
    transform: scale(1.1) rotate(4deg);
  }
  100% {
    transform: none;
    opacity: 1;
  }
}

.spark:nth-child(3n + 1) {
  animation: erupt 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  animation-delay: calc(var(--i, 0) * 80ms);
}`,
raw`.field input:not([type="checkbox"]):focus-visible {
  outline: 3px solid color-mix(in srgb, var(--accent) 70%, white);
  outline-offset: 2px;
}

@supports (container-type: inline-size) {
  .panel {
    container: panel / inline-size;
  }

  @container panel (min-width: 40rem) {
    .panel h2 {
      font-size: clamp(1.5rem, 4cqi, 3rem);
    }
  }
}`
      ]
    },
    sql: {
      leicht: [
raw`SELECT name, score
FROM players
WHERE score > 100
ORDER BY score DESC;`,
raw`INSERT INTO players (name, score)
VALUES ('Mia', 42), ('Ben', 17);`,
raw`UPDATE players
SET score = score + 10
WHERE name = 'Lea';`
      ],
      mittel: [
raw`CREATE TABLE games (
    id INTEGER PRIMARY KEY,
    title VARCHAR(80) NOT NULL,
    price DECIMAL(6, 2) DEFAULT 0,
    released DATE,
    UNIQUE (title, released)
);`,
raw`SELECT p.name, COUNT(*) AS rounds, AVG(r.score) AS average
FROM players AS p
INNER JOIN rounds AS r ON r.player_id = p.id
WHERE r.played_at >= '2026-01-01'
GROUP BY p.name
HAVING COUNT(*) >= 5
ORDER BY average DESC
LIMIT 10;`,
raw`SELECT title,
    CASE
        WHEN price = 0 THEN 'free'
        WHEN price < 10 THEN 'cheap'
        ELSE 'expensive'
    END AS category
FROM games
WHERE title LIKE '%volcano%' OR price IS NULL;`
      ],
      schwer: [
raw`WITH ranked AS (
    SELECT
        player_id,
        score,
        ROW_NUMBER() OVER (
            PARTITION BY player_id
            ORDER BY score DESC
        ) AS place
    FROM rounds
)
SELECT p.name, r.score
FROM ranked AS r
LEFT JOIN players AS p ON p.id = r.player_id
WHERE r.place = 1
ORDER BY r.score DESC;`,
raw`CREATE INDEX idx_rounds_player ON rounds (player_id, played_at);

DELETE FROM rounds
WHERE player_id NOT IN (SELECT id FROM players)
    OR played_at < '2020-01-01';

SELECT DISTINCT p.name, COALESCE(p.country, 'unknown') AS country
FROM players AS p
WHERE EXISTS (
    SELECT 1 FROM rounds AS r
    WHERE r.player_id = p.id AND r.score BETWEEN 50 AND 99
);`,
raw`WITH RECURSIVE tree AS (
    SELECT id, name, parent_id, 0 AS depth
    FROM folders
    WHERE parent_id IS NULL
    UNION ALL
    SELECT f.id, f.name, f.parent_id, t.depth + 1
    FROM folders AS f
    JOIN tree AS t ON f.parent_id = t.id
)
SELECT depth, COUNT(*) AS folders, MAX(name) AS last_name
FROM tree
GROUP BY depth
ORDER BY depth ASC;`
      ]
    },
    luau: {
      leicht: [
raw`local Players = game:GetService("Players")

Players.PlayerAdded:Connect(function(player)
    print(player.Name .. " joined")
end)`,
raw`local part = Instance.new("Part")
part.Size = Vector3.new(4, 1, 4)
part.Anchored = true
part.Parent = workspace`,
raw`local door = script.Parent

for i = 1, 10 do
    door.Transparency = i / 10
    task.wait(0.1)
end`
      ],
      mittel: [
raw`local Players = game:GetService("Players")

Players.PlayerAdded:Connect(function(player)
    local stats = Instance.new("Folder")
    stats.Name = "leaderstats"
    stats.Parent = player

    local coins = Instance.new("IntValue")
    coins.Name = "Coins"
    coins.Value = 0
    coins.Parent = stats
end)`,
raw`local lava = script.Parent

local function onTouch(hit)
    local character = hit.Parent
    local humanoid = character:FindFirstChildOfClass("Humanoid")
    if humanoid and humanoid.Health > 0 then
        humanoid.Health = 0
    end
end

lava.Touched:Connect(onTouch)`,
raw`local TweenService = game:GetService("TweenService")

local platform = script.Parent
local info = TweenInfo.new(2, Enum.EasingStyle.Sine)
local goal = { Position = platform.Position + Vector3.new(0, 12, 0) }

local tween = TweenService:Create(platform, info, goal)
tween:Play()
tween.Completed:Wait()`
      ],
      schwer: [
`local DataStoreService = game:GetService("DataStoreService")
local store = DataStoreService:GetDataStore("PlayerData")

local function save(player: Player): boolean
    local coins = player.leaderstats.Coins.Value
    local ok, err = pcall(function()
        store:UpdateAsync("user_" .. player.UserId, function(old)
            local data = old or { coins = 0 }
            data.coins = math.max(data.coins, coins)
            return data
        end)
    end)
    if not ok then
        warn(\`Could not save {player.Name}: {err}\`)
    end
    return ok
end`,
raw`local ReplicatedStorage = game:GetService("ReplicatedStorage")
local buyEvent = ReplicatedStorage:WaitForChild("BuyItem")
local prices: { [string]: number } = { Sword = 50, Shield = 80 }

buyEvent.OnServerEvent:Connect(function(player, item)
    local price = prices[item]
    if typeof(item) ~= "string" or not price then
        return
    end
    local coins = player.leaderstats.Coins
    if coins.Value < price then
        return
    end
    coins.Value -= price
    ReplicatedStorage.Items[item]:Clone().Parent = player.Backpack
end)`,
`local Pet = {}
Pet.__index = Pet

export type Pet = typeof(setmetatable({} :: {
    name: string,
    level: number,
}, Pet))

function Pet.new(name: string): Pet
    return setmetatable({ name = name, level = 1 }, Pet)
end

function Pet.feed(self: Pet, amount: number)
    for _ = 1, amount do
        self.level += 1
        if self.level % 5 == 0 then
            print(\`{self.name} reached level {self.level}!\`)
        end
    end
end

return Pet`
      ]
    },
    lua: {
      leicht: [
raw`local name = io.read()
print("Hello, " .. name .. "!")`,
raw`local sum = 0
for i = 1, 100 do
    sum = sum + i
end
print(sum)`,
raw`local function square(n)
    return n * n
end

print(square(12))`
      ],
      mittel: [
raw`local colors = { "red", "green", "blue" }
table.insert(colors, "yellow")

for index, color in ipairs(colors) do
    print(index, color:upper())
end

print(#colors, table.concat(colors, ", "))`,
raw`local function factorial(n)
    if n <= 1 then
        return 1
    end
    return n * factorial(n - 1)
end

for i = 1, 5 do
    print(i .. "! = " .. factorial(i))
end`,
raw`function love.update(dt)
    if love.keyboard.isDown("right") then
        player.x = player.x + player.speed * dt
    elseif love.keyboard.isDown("left") then
        player.x = player.x - player.speed * dt
    end
end

function love.draw()
    love.graphics.rectangle("fill", player.x, player.y, 32, 32)
end`
      ],
      schwer: [
raw`local Stack = {}
Stack.__index = Stack

function Stack.new()
    return setmetatable({ items = {}, size = 0 }, Stack)
end

function Stack:push(value)
    self.size = self.size + 1
    self.items[self.size] = value
end

function Stack:pop()
    if self.size == 0 then
        return nil, "stack is empty"
    end
    local value = self.items[self.size]
    self.items[self.size] = nil
    self.size = self.size - 1
    return value
end`,
raw`local function parse(text)
    local result = {}
    for line in text:gmatch("[^\r\n]+") do
        local key, value = line:match("^%s*([%w_]+)%s*=%s*(.-)%s*$")
        if key and value ~= "" then
            result[key] = tonumber(value) or value
        end
    end
    return result
end

local config = parse("width = 800\nheight = 600\ntitle = Lava")
for key, value in pairs(config) do
    print(string.format("%-8s %s", key, tostring(value)))
end`,
raw`local function producer(limit)
    return coroutine.wrap(function()
        local a, b = 0, 1
        while a <= limit do
            coroutine.yield(a)
            a, b = b, a + b
        end
    end)
end

for n in producer(1000) do
    local ok, err = pcall(assert, n % 2 == 0, "odd number")
    if not ok then
        io.write("[", n, ": ", err, "] ")
    end
end`
      ]
    },
    bash: {
      leicht: [
raw`#!/bin/bash
echo "What is your name?"
read -r name
echo "Hello, $name!"`,
raw`for file in *.txt; do
    echo "Found: $file"
done`,
raw`mkdir -p backup
cp -r notes backup/
ls -la backup | wc -l`
      ],
      mittel: [
raw`#!/bin/bash
if [[ $# -lt 1 ]]; then
    echo "Usage: $0 <folder>" >&2
    exit 1
fi

count=$(find "$1" -type f | wc -l)
echo "$1 contains $count files"`,
raw`count=5
while (( count > 0 )); do
    echo "Start in $count"
    sleep 1
    (( count-- ))
done
echo "Go!"`,
raw`ask() {
    local answer
    read -rp "$1 [y/n] " answer
    [[ "$answer" == [yY]* ]]
}

if ask "Delete old logs?"; then
    find logs -name "*.log" -mtime +30 -delete
fi`
      ],
      schwer: [
`#!/usr/bin/env bash
set -euo pipefail

target="\${1:-$HOME/backup}"
stamp="$(date +%Y-%m-%d)"
archive="$target/project-$stamp.tar.gz"

mkdir -p "$target"
tar --exclude="node_modules" -czf "$archive" ./src ./docs
printf 'Saved %s (%s)\\n' "\${archive##*/}" "$(du -h "$archive" | cut -f1)"

ls -1t "$target"/project-*.tar.gz | tail -n +6 | xargs -r rm --`,
`while getopts ":n:vh" option; do
    case "$option" in
        n) name="$OPTARG" ;;
        v) verbose=1 ;;
        h)
            echo "Usage: \${0##*/} [-v] [-n name]"
            exit 0
            ;;
        *)
            echo "Unknown option: -$OPTARG" >&2
            exit 2
            ;;
    esac
done
shift $((OPTIND - 1))

[[ -n "\${verbose:-}" ]] && echo "Name: \${name:-none}, rest: $*"`,
`declare -A counts
while IFS=' ' read -r ip _ _ _ _ _ path _ status _; do
    if [[ "$status" =~ ^[45][0-9]{2}$ ]]; then
        (( counts["$ip"] += 1 ))
        echo "$status \${path%%\\?*}" >> errors.txt
    fi
done < access.log

for ip in "\${!counts[@]}"; do
    printf '%6d %s\\n' "\${counts[$ip]}" "$ip"
done | sort -rn | head -n 10`
      ]
    },
    json: {
      leicht: [
raw`{
  "name": "Mia",
  "level": 12,
  "online": true
}`,
raw`{
  "colors": ["red", "green", "blue"],
  "default": "green"
}`,
raw`[
  { "id": 1, "title": "Pong" },
  { "id": 2, "title": "Snake" }
]`
      ],
      mittel: [
raw`{
  "name": "typing-game",
  "version": "1.4.0",
  "private": true,
  "scripts": {
    "start": "node server.js",
    "test": "node --test"
  },
  "dependencies": {
    "express": "^4.19.2"
  }
}`,
raw`{
  "city": "Catania",
  "position": { "lat": 37.5079, "lon": 15.083 },
  "forecast": [
    { "day": "Mon", "min": 14, "max": 22, "rain": 0.1 },
    { "day": "Tue", "min": 12, "max": 19, "rain": 0.65 }
  ]
}`,
raw`{
  "editor.fontSize": 15,
  "editor.tabSize": 4,
  "editor.formatOnSave": true,
  "files.exclude": {
    "**/.git": true,
    "**/node_modules": true
  }
}`
      ],
      schwer: [
raw`{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["name", "email"],
  "properties": {
    "name": { "type": "string", "minLength": 1 },
    "email": { "type": "string", "pattern": "^[^@]+@[^@]+$" },
    "age": { "type": ["integer", "null"], "minimum": 0 }
  },
  "additionalProperties": false
}`,
raw`{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [105.423, -6.102]
      },
      "properties": {
        "name": "Krakatoa",
        "height": 813,
        "eruptions": [1883, 1927, 2018],
        "note": "Loudest \"clack\" ever\nheard"
      }
    }
  ]
}`,
raw`{
  "save": {
    "id": "7f3a-91bc",
    "time": 1.7849e12,
    "player": { "hp": 87.5, "pos": [-12, 4, 0.25], "dead": false },
    "inventory": [
      { "item": "pickaxe", "slot": 0, "enchant": null },
      { "item": "torch", "slot": 8, "amount": 64 }
    ],
    "path": "C:\\Games\\Lava\\save_01.dat"
  }
}`
      ]
    },
    dart: {
      leicht: [
raw`void main() {
  var name = 'Mia';
  print('Hello, $name!');
}`,
raw`int add(int a, int b) {
  return a + b;
}

void main() => print(add(2, 3));`,
raw`void main() {
  final fruits = ['apple', 'pear', 'plum'];
  for (final fruit in fruits) {
    print(fruit.toUpperCase());
  }
}`
      ],
      mittel: [
raw`class Player {
  final String name;
  int score;

  Player(this.name, {this.score = 0});

  void win([int points = 10]) => score += points;

  @override
  String toString() => '$name: $score';
}`,
`Future<String> loadTitle(Uri url) async {
  final response = await http.get(url);
  if (response.statusCode != 200) {
    throw Exception('Status \${response.statusCode}');
  }
  return jsonDecode(response.body)['title'] as String;
}`,
raw`Map<String, int> countWords(String text) {
  final counts = <String, int>{};
  for (final word in text.toLowerCase().split(' ')) {
    counts.update(word, (n) => n + 1, ifAbsent: () => 1);
  }
  return counts;
}`
      ],
      schwer: [
raw`class CounterPage extends StatefulWidget {
  const CounterPage({super.key});

  @override
  State<CounterPage> createState() => _CounterPageState();
}

class _CounterPageState extends State<CounterPage> {
  int _count = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('Count: $_count')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => setState(() => _count++),
        child: const Icon(Icons.add),
      ),
    );
  }
}`,
raw`sealed class Shape {}

class Circle extends Shape {
  Circle(this.radius);
  final double radius;
}

class Rect extends Shape {
  Rect(this.width, this.height);
  final double width, height;
}

double area(Shape shape) => switch (shape) {
      Circle(:final radius) => 3.14159 * radius * radius,
      Rect(width: final w, height: final h) => w * h,
    };`,
`Stream<int> countdown(int from) async* {
  for (var i = from; i >= 0; i--) {
    yield i;
    await Future.delayed(const Duration(seconds: 1));
  }
}

extension Clock on int {
  String get clock =>
      '\${this ~/ 60}:\${(this % 60).toString().padLeft(2, '0')}';
}

Future<void> main() async {
  await for (final second in countdown(90).where((s) => s.isEven)) {
    print(second.clock);
  }
}`
      ]
    },
    r: {
      leicht: [
raw`numbers <- c(4, 8, 15, 16, 23, 42)
mean(numbers)
max(numbers)`,
raw`square <- function(x) {
  x^2
}

print(square(1:5))`,
raw`for (i in 1:3) {
  cat("Round", i, "\n")
}`
      ],
      mittel: [
raw`scores <- data.frame(
  name = c("Mia", "Ben", "Lea"),
  points = c(42, 17, 58)
)

best <- scores[scores$points > 20, ]
best[order(-best$points), ]`,
raw`grade <- function(points) {
  if (points >= 90) {
    "A"
  } else if (points >= 75) {
    "B"
  } else {
    "C"
  }
}

sapply(c(95, 80, 40), grade)`,
raw`data <- read.csv("weather.csv", stringsAsFactors = FALSE)
data$date <- as.Date(data$date)
warm <- subset(data, temp > 25 & !is.na(temp))

plot(warm$date, warm$temp, type = "l", col = "tomato")
abline(h = mean(warm$temp), lty = 2)`
      ],
      schwer: [
raw`library(dplyr)
library(ggplot2)

summary <- mtcars %>%
  filter(hp > 100) %>%
  group_by(cyl) %>%
  summarise(mpg = mean(mpg), n = n(), .groups = "drop") %>%
  mutate(label = paste0(cyl, " cylinders (", n, ")"))

ggplot(summary, aes(x = label, y = mpg, fill = factor(cyl))) +
  geom_col(show.legend = FALSE) +
  labs(title = "Fuel economy", x = NULL, y = "Miles per gallon") +
  theme_minimal()`,
raw`bootstrap <- function(x, fun = mean, times = 1000L, level = 0.95) {
  stopifnot(is.numeric(x), length(x) > 1)
  draws <- replicate(times, fun(sample(x, replace = TRUE)))
  alpha <- (1 - level) / 2
  list(
    estimate = fun(x),
    interval = quantile(draws, c(alpha, 1 - alpha))
  )
}

set.seed(42)
result <- bootstrap(rnorm(50, mean = 10, sd = 2))
cat(sprintf("%.2f [%.2f, %.2f]\n", result$estimate,
            result$interval[[1]], result$interval[[2]]))`,
`read_safe <- function(path) {
  tryCatch(
    {
      lines <- readLines(path, warn = FALSE)
      parts <- strsplit(lines[nzchar(lines)], "\\\\s*=\\\\s*")
      setNames(
        lapply(parts, \`[\`, 2),
        vapply(parts, \`[\`, character(1), 1)
      )
    },
    error = function(e) {
      message("Could not read ", path, ": ", conditionMessage(e))
      NULL
    }
  )
}`
      ]
    },
    yaml: {
      leicht: [
raw`name: Mia
level: 12
online: true`,
raw`shopping:
  - apples
  - bread
  - milk`,
raw`server:
  host: localhost
  port: 8080
  debug: false`
      ],
      mittel: [
raw`version: "3.9"
services:
  web:
    image: nginx:alpine
    ports:
      - "8080:80"
    volumes:
      - ./public:/usr/share/nginx/html:ro`,
raw`# Settings for the game
game:
  title: "Lava Run"
  lives: 3
  colors: [red, orange, yellow]
  window: { width: 1280, height: 720 }`,
raw`site_name: Volcano Guide
theme:
  name: material
  features:
    - navigation.tabs
    - search.highlight
nav:
  - Home: index.md
  - Facts: facts/index.md`
      ],
      schwer: [
`name: Tests
on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node: [20, 22]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: \${{ matrix.node }}
      - run: npm ci && npm test`,
raw`apiVersion: apps/v1
kind: Deployment
metadata:
  name: clack-api
  labels: { app: clack }
spec:
  replicas: 3
  selector:
    matchLabels: { app: clack }
  template:
    metadata:
      labels: { app: clack }
    spec:
      containers:
        - name: api
          image: "example.org/clack:1.2.0"
          env:
            - name: LOG_LEVEL
              value: "info"`,
raw`defaults: &defaults
  adapter: postgres
  pool: 5
  timeout: 5_000

development:
  <<: *defaults
  database: volcano_dev

production:
  <<: *defaults
  database: volcano
  url: "postgres://db.example.org:5432/volcano?ssl=true"
  notes: |
    Run backups every night.
    Never restart during an eruption!`
      ]
    },
    gdscript: {
      leicht: [
raw`extends Node

func _ready():
    print("Hello, Godot!")`,
raw`var coins = 0

func collect(amount):
    coins += amount
    print("Coins: ", coins)`,
raw`for i in range(3):
    var enemy = Enemy.new()
    enemy.position.x = i * 100
    add_child(enemy)`
      ],
      mittel: [
raw`extends Area2D

signal collected(value)

@export var value: int = 5

func _on_body_entered(body):
    if body.is_in_group("player"):
        collected.emit(value)
        queue_free()`,
raw`extends Label

var time_left := 60.0

func _process(delta: float) -> void:
    time_left = max(0.0, time_left - delta)
    text = "Time: %d" % ceil(time_left)
    if time_left == 0.0:
        get_tree().change_scene_to_file("res://game_over.tscn")`,
raw`func spawn_enemy(scene: PackedScene, points: Array) -> Node2D:
    var enemy := scene.instantiate() as Node2D
    enemy.global_position = points.pick_random().global_position
    $Enemies.add_child(enemy)
    return enemy`
      ],
      schwer: [
raw`extends CharacterBody2D

const SPEED = 300.0
const JUMP_VELOCITY = -420.0

@onready var sprite: AnimatedSprite2D = $AnimatedSprite2D

func _physics_process(delta: float) -> void:
    if not is_on_floor():
        velocity += get_gravity() * delta
    if Input.is_action_just_pressed("jump") and is_on_floor():
        velocity.y = JUMP_VELOCITY

    var direction := Input.get_axis("left", "right")
    velocity.x = move_toward(velocity.x, direction * SPEED, 40.0)
    if direction != 0.0:
        sprite.flip_h = direction < 0.0
    sprite.play("run" if direction else "idle")
    move_and_slide()`,
raw`enum State { IDLE, CHASE, ATTACK }

var state: State = State.IDLE
var target: Node2D

func _physics_process(_delta: float) -> void:
    if not is_instance_valid(target):
        state = State.IDLE
        return
    var distance := global_position.distance_to(target.global_position)
    match state:
        State.IDLE when distance < 400.0:
            state = State.CHASE
        State.CHASE:
            velocity = global_position.direction_to(target.global_position) * 90
            if distance < 32.0:
                state = State.ATTACK
        State.ATTACK:
            target.call_deferred("take_damage", 1)`,
raw`const SAVE_PATH := "user://save.json"

func save_game(data: Dictionary) -> Error:
    var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
    if file == null:
        return FileAccess.get_open_error()
    file.store_string(JSON.stringify(data, "\t"))
    return OK

func load_game() -> Dictionary:
    if not FileAccess.file_exists(SAVE_PATH):
        return { "level": 1, "coins": 0 }
    var text := FileAccess.get_file_as_string(SAVE_PATH)
    var data = JSON.parse_string(text)
    return data if data is Dictionary else {}`
      ]
    }
  };
}
