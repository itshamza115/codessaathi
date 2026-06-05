# Generates the CodesSaathi Architecture & Learning Guide PDF.
import math
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib.colors import HexColor, white
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Preformatted,
    Table, TableStyle, PageBreak,
)
from reportlab.graphics.shapes import Drawing, Rect, String, Line, Polygon

# ---- palette ---------------------------------------------------------------
NAVY = HexColor('#0a0e1a')
INK = HexColor('#1f2937')
SLATE = HexColor('#475569')
MUTED = HexColor('#6b7280')
BLUE = HexColor('#3b6cf6')
BLUE_D = HexColor('#2a52d8')
PURPLE = HexColor('#7c5cff')
GREEN = HexColor('#16a34a')
GREEN_BG = HexColor('#ecfdf5')
CODE_BG = HexColor('#f4f6fb')
CODE_BD = HexColor('#dde3f0')
LIGHT = HexColor('#eef3ff')
AMBER_BG = HexColor('#fff7ed')
AMBER = HexColor('#d97706')
RULE = HexColor('#e5e7eb')

PAGE_W, PAGE_H = letter
MARGIN = 54
CONTENT_W = PAGE_W - 2 * MARGIN


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


# ---- styles ----------------------------------------------------------------
styles = getSampleStyleSheet()
S = {}
S['title'] = ParagraphStyle('t', fontName='Helvetica-Bold', fontSize=30, leading=34, textColor=white)
S['subtitle'] = ParagraphStyle('st', fontName='Helvetica', fontSize=13, leading=18, textColor=HexColor('#c7d2fe'))
S['h1'] = ParagraphStyle('h1', fontName='Helvetica-Bold', fontSize=17, leading=21, textColor=NAVY, spaceBefore=18, spaceAfter=4)
S['h2'] = ParagraphStyle('h2', fontName='Helvetica-Bold', fontSize=12.5, leading=16, textColor=BLUE_D, spaceBefore=12, spaceAfter=3)
S['body'] = ParagraphStyle('b', fontName='Helvetica', fontSize=10, leading=15, textColor=INK, spaceAfter=7)
S['bullet'] = ParagraphStyle('bu', parent=S['body'], leftIndent=14, bulletIndent=2, spaceAfter=3)
S['small'] = ParagraphStyle('sm', fontName='Helvetica', fontSize=8.5, leading=12, textColor=MUTED)
S['code'] = ParagraphStyle('c', fontName='Courier', fontSize=8.3, leading=11.5, textColor=INK,
                           backColor=CODE_BG, borderColor=CODE_BD, borderWidth=0.6,
                           borderPadding=8, spaceBefore=4, spaceAfter=10)
S['cap'] = ParagraphStyle('cap', fontName='Helvetica-Oblique', fontSize=8.5, leading=12, textColor=MUTED, spaceAfter=10)
S['co_t'] = ParagraphStyle('cot', fontName='Helvetica-Bold', fontSize=10, leading=13, textColor=NAVY, spaceAfter=2)
S['co_b'] = ParagraphStyle('cob', fontName='Helvetica', fontSize=9.3, leading=13, textColor=INK)
S['th'] = ParagraphStyle('th', fontName='Helvetica-Bold', fontSize=9, leading=12, textColor=white)
S['td'] = ParagraphStyle('td', fontName='Helvetica', fontSize=9, leading=12.5, textColor=INK)
S['tdb'] = ParagraphStyle('tdb', fontName='Helvetica-Bold', fontSize=9, leading=12.5, textColor=NAVY)


def P(txt, st='body'):
    return Paragraph(txt, S[st])


def bullets(items):
    return [Paragraph(f'&bull;&nbsp;&nbsp;{t}', S['bullet']) for t in items]


def code(txt):
    return Preformatted(esc(txt), S['code'])


def callout(title, body, accent=BLUE, bg=LIGHT):
    inner = [P(title, 'co_t'), P(body, 'co_b')]
    t = Table([[inner]], colWidths=[CONTENT_W])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), bg),
        ('LEFTPADDING', (0, 0), (-1, -1), 12),
        ('RIGHTPADDING', (0, 0), (-1, -1), 12),
        ('TOPPADDING', (0, 0), (-1, -1), 9),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 9),
        ('LINEBEFORE', (0, 0), (0, -1), 3, accent),
    ]))
    return t


def table(rows, widths, header=True):
    data = []
    for r, row in enumerate(rows):
        cells = []
        for c, val in enumerate(row):
            if r == 0 and header:
                cells.append(Paragraph(val, S['th']))
            else:
                cells.append(Paragraph(val, S['tdb'] if c == 0 else S['td']))
        data.append(cells)
    t = Table(data, colWidths=widths, repeatRows=1 if header else 0)
    style = [
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 7),
        ('RIGHTPADDING', (0, 0), (-1, -1), 7),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [white, HexColor('#f8fafc')]),
        ('LINEBELOW', (0, 0), (-1, -1), 0.4, RULE),
    ]
    if header:
        style.append(('BACKGROUND', (0, 0), (-1, 0), NAVY))
    t.setStyle(TableStyle(style))
    return t


# ---- architecture diagram --------------------------------------------------
def arch_diagram():
    d = Drawing(CONTENT_W, 250)

    def box(x, y, w, h, lines, fill, stroke):
        d.add(Rect(x, y, w, h, rx=8, ry=8, fillColor=fill, strokeColor=stroke, strokeWidth=1.3))
        n = len(lines)
        total = n * 13
        for i, (txt, sz, col, bold) in enumerate(lines):
            yy = y + h / 2 + total / 2 - (i + 1) * 13 + 4
            d.add(String(x + w / 2, yy, txt, textAnchor='middle', fontSize=sz,
                         fillColor=col, fontName='Helvetica-Bold' if bold else 'Helvetica'))

    def head(x, y, ang, color, size=7):
        d.add(Polygon([x, y,
                       x - size * math.cos(ang - 0.45), y - size * math.sin(ang - 0.45),
                       x - size * math.cos(ang + 0.45), y - size * math.sin(ang + 0.45)],
                      fillColor=color, strokeColor=color))

    def arrow(x1, y1, x2, y2, color, label=None, both=True, dash=False, loff=10):
        ln = Line(x1, y1, x2, y2, strokeColor=color, strokeWidth=1.4)
        if dash:
            ln.strokeDashArray = [3, 3]
        d.add(ln)
        ang = math.atan2(y2 - y1, x2 - x1)
        head(x2, y2, ang, color)
        if both:
            head(x1, y1, ang + math.pi, color)
        if label:
            d.add(String((x1 + x2) / 2, (y1 + y2) / 2 + loff, label, textAnchor='middle',
                         fontSize=7.5, fillColor=color, fontName='Helvetica-Bold'))

    box(0, 150, 150, 72, [("Browser A (User 1)", 9.5, NAVY, True),
                          ("React + Monaco editor", 8, SLATE, False),
                          ("Socket.IO client", 8, SLATE, False)], LIGHT, BLUE)
    box(0, 28, 150, 72, [("Browser B (User 2)", 9.5, NAVY, True),
                         ("React + Monaco editor", 8, SLATE, False),
                         ("Socket.IO client", 8, SLATE, False)], LIGHT, BLUE)
    box(205, 90, 150, 80, [("Backend", 10.5, white, True),
                           ("Express + Socket.IO", 8, HexColor('#cbd5e1'), False),
                           ("In-memory room state", 8, HexColor('#cbd5e1'), False)], NAVY, PURPLE)
    box(405, 95, CONTENT_W - 405, 72, [("Wandbox", 10, NAVY, True),
                                       ("Sandboxed", 8, SLATE, False),
                                       ("code runner", 8, SLATE, False)], GREEN_BG, GREEN)

    arrow(150, 188, 205, 158, BLUE, "WebSocket", both=True, loff=9)
    arrow(150, 60, 205, 108, BLUE, "WebSocket", both=True, loff=-12)
    arrow(355, 130, 405, 130, GREEN, "HTTPS /execute", both=False, loff=9)
    arrow(405, 118, 355, 118, GREEN, None, both=False)
    return d


# ---- build document --------------------------------------------------------
def on_page(canvas, doc):
    canvas.saveState()
    canvas.setFont('Helvetica', 8)
    canvas.setFillColor(MUTED)
    canvas.drawString(MARGIN, 36, 'CodesSaathi — Architecture & Learning Guide')
    canvas.drawRightString(PAGE_W - MARGIN, 36, f'Page {doc.page}')
    canvas.setStrokeColor(RULE)
    canvas.line(MARGIN, 46, PAGE_W - MARGIN, 46)
    canvas.restoreState()


def on_cover(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(NAVY)
    canvas.rect(0, PAGE_H - 250, PAGE_W, 250, fill=1, stroke=0)
    canvas.setFillColor(BLUE)
    canvas.rect(0, PAGE_H - 256, PAGE_W, 6, fill=1, stroke=0)
    # logo brackets
    canvas.setStrokeColor(HexColor('#5b8cff'))
    canvas.setLineWidth(3)
    cx, cy = MARGIN + 14, PAGE_H - 120
    canvas.line(cx, cy, cx - 12, cy - 12)
    canvas.line(cx - 12, cy - 12, cx, cy - 24)
    canvas.line(cx + 24, cy, cx + 36, cy - 12)
    canvas.line(cx + 36, cy - 12, cx + 24, cy - 24)
    canvas.restoreState()


story = []
story.append(Spacer(1, 120))
story.append(P('CodesSaathi', 'title'))
story.append(P('Architecture &amp; Learning Guide', 'subtitle'))
story.append(Spacer(1, 70))
story.append(P('A plain-English tour of how your real-time collaborative code editor works — '
               'the languages, frameworks, APIs and concepts behind it, and how to talk about '
               'them with confidence.', 'body'))
story.append(Spacer(1, 6))
story.append(callout('How to use this guide',
                     'Read it top to bottom once, then keep it next to the code. Each section names '
                     'the exact files involved so you can jump in and see the real thing. The final '
                     'sections give you interview talking points and a learning roadmap.', BLUE, LIGHT))
story.append(Spacer(1, 14))
story.append(P('Contents', 'h2'))
toc = [
    '1. What you built', '2. The tech stack at a glance', '3. Languages &amp; why each is used',
    '4. Architecture: the two-process model', '5. How real-time collaboration works',
    '6. How safe code execution works', '7. Room state &amp; isolation',
    '8. The frontend, file by file', '9. The theming system',
    '10. Key concepts you can now explain', '11. Interview talking points &amp; Q&amp;A',
    '12. Glossary', '13. What to learn next',
]
for t in toc:
    story.append(P(f'&bull;&nbsp;&nbsp;{t}', 'bullet'))
story.append(PageBreak())

# 1
story.append(P('1. What you built', 'h1'))
story.append(P('CodesSaathi is a <b>real-time collaborative code editor</b> — like Google Docs, but '
               'for code. A user creates a room, shares a short key, and a second person joins the same '
               'room and edits the same document live. Everyone sees each other\'s changes instantly, can '
               'switch the programming language, and can run the code in a built-in terminal that shows '
               'the output.', 'body'))
story.append(P('It is a <b>full-stack</b> application: a website (the "frontend") that people open in a '
               'browser, and a server (the "backend") that coordinates the live editing and runs code '
               'safely. The two talk to each other constantly while a room is open.', 'body'))
story.append(callout('The one-sentence version (memorize this)',
                     'CodesSaathi is a full-stack TypeScript app where a React + Monaco frontend syncs '
                     'edits in real time through a Node/Express + Socket.IO backend, and runs user code '
                     'in an external sandbox instead of on the server.', PURPLE, HexColor('#f5f3ff')))

# 2
story.append(P('2. The tech stack at a glance', 'h1'))
story.append(P('Every tool, what it does, and why it is here:', 'body'))
story.append(table([
    ['Layer', 'Technology', 'What it does / why'],
    ['Language', 'TypeScript', 'JavaScript with types — catches bugs before you run the app.'],
    ['Frontend UI', 'React', 'Builds the interface from reusable components.'],
    ['Build tool', 'Vite', 'Runs the dev server and bundles the site for production (fast).'],
    ['Styling', 'Tailwind CSS', 'Utility classes for styling; powers the theme system via CSS variables.'],
    ['Editor', 'Monaco Editor', 'The same code editor that powers VS Code (syntax highlighting, etc.).'],
    ['Routing', 'React Router', 'Maps URLs (/ and /room/:id) to pages without full reloads.'],
    ['Realtime (client)', 'Socket.IO client', 'Keeps a live two-way connection to the backend.'],
    ['Runtime', 'Node.js', 'Runs the JavaScript/TypeScript backend outside the browser.'],
    ['Web server', 'Express', 'Handles HTTP requests (the REST API, e.g. /api/execute).'],
    ['Realtime (server)', 'Socket.IO', 'Broadcasts edits to everyone in a room over WebSockets.'],
    ['Code execution', 'Wandbox API', 'External sandbox that compiles/runs user code safely.'],
], [70, 110, CONTENT_W - 180]))

story.append(PageBreak())

# 3
story.append(P('3. Languages &amp; why each is used', 'h1'))
story.append(P('<b>TypeScript</b> is the main language — used for both the frontend and the backend. '
               'It is JavaScript plus a type system, so the editor warns you about mistakes (like passing '
               'the wrong kind of value) while you type, instead of at runtime.', 'body'))
story.append(P('<b>JavaScript</b> is what TypeScript compiles down to — it is what actually runs in the '
               'browser and in Node. <b>HTML &amp; CSS</b> describe the page structure and styling '
               '(Tailwind generates most of the CSS for you). <b>JSON</b> and <b>YAML</b> are '
               'configuration formats (package.json, tsconfig.json, render.yaml).', 'body'))
story.append(callout('Not to be confused',
                     'The 12 languages users can RUN in the app (Python, C++, Java, Go, Rust, ...) are '
                     'not languages the app is written in. The app sends that code to the Wandbox sandbox '
                     'to execute — CodesSaathi itself is written in TypeScript.', AMBER, AMBER_BG))

# 4
story.append(P('4. Architecture: the two-process model', 'h1'))
story.append(P('The app is split into two programs that run independently and talk over the network. '
               'This separation is why deployment uses two hosts (a static host for the frontend, a '
               'WebSocket-capable host for the backend).', 'body'))
story.append(arch_diagram())
story.append(P('Both browsers hold a live Socket.IO connection to the backend. When one types, the '
               'backend stores the change and forwards it to the other. To run code, the backend calls '
               'the Wandbox sandbox and returns the result — user code never executes on our server.',
               'cap'))
story.append(table([
    ['Folder', 'Process', 'Responsibilities'],
    ['client/', 'Frontend (browser)', 'UI, editor, routing, sending/receiving edits, theming.'],
    ['server/', 'Backend (Node)', 'Rooms, broadcasting edits, presence, the /api/execute proxy.'],
], [70, 130, CONTENT_W - 200]))

story.append(PageBreak())

# 5
story.append(P('5. How real-time collaboration works', 'h1'))
story.append(P('Real-time sync uses <b>Socket.IO</b>, a library built on top of <b>WebSockets</b> — a '
               'persistent, two-way connection (unlike a normal request that opens, responds, and closes). '
               'Each room is a Socket.IO "room" on the server; messages are only sent to members of that '
               'room, which keeps rooms isolated.', 'body'))
story.append(P('The message protocol (server file: <font name="Courier">server/src/socket.ts</font>):', 'h2'))
story.append(table([
    ['Direction', 'Event', 'Meaning'],
    ['client &rarr; server', 'join-room', 'I am entering this room.'],
    ['client &rarr; server', 'code-change', 'I edited the code (here is the new text).'],
    ['client &rarr; server', 'language-change', 'I switched the language.'],
    ['server &rarr; client', 'room-state', 'Here is the current code/language/user-count.'],
    ['server &rarr; client', 'code-update', 'Someone else edited — apply this.'],
    ['server &rarr; client', 'users-count', 'The number of people online changed.'],
], [95, 95, CONTENT_W - 190]))
story.append(P('The sync flow for a single keystroke:', 'h2'))
for t in [
    'You type &rarr; Monaco fires an <font name="Courier">onChange</font>.',
    'The client emits <font name="Courier">code-change</font> with the new text.',
    'The server stores it and broadcasts <font name="Courier">code-update</font> to '
    '<b>everyone except you</b> (<font name="Courier">socket.to(room)</font>).',
    'Their client applies the update straight into Monaco.',
]:
    story.append(P(f'&bull;&nbsp;&nbsp;{t}', 'bullet'))
story.append(Spacer(1, 6))
story.append(callout('Two subtle problems this design solves',
                     '(1) <b>Infinite loops:</b> broadcasting only to OTHERS means your own edit never '
                     'echoes back to you. (2) <b>Cursor jumps:</b> incoming edits are applied with a '
                     'single targeted edit while a "suppress" flag stops that programmatic change from '
                     'being re-broadcast — so your cursor stays put. See '
                     '<font name="Courier">client/src/components/Editor.tsx</font>.', BLUE, LIGHT))

# 6
story.append(P('6. How safe code execution works', 'h1'))
story.append(P('Running code a stranger typed is dangerous, so the backend <b>never</b> uses raw system '
               'commands. Instead, <font name="Courier">POST /api/execute</font> forwards the code to '
               '<b>Wandbox</b>, an external sandbox with CPU/memory/time limits and full process '
               'isolation (server file: <font name="Courier">server/src/execute.ts</font>).', 'body'))
story.append(code('POST /api/execute\n'
                  '{ "language": "python", "code": "print(1+1)", "stdin": "" }\n\n'
                  '-> { "status": "success", "output": "2\\n",\n'
                  '     "error": "", "executionTime": "0.21s" }'))
story.append(callout('Security talking point',
                     'This is a REST endpoint that acts as a proxy to a sandboxed execution service. '
                     'The threat ("untrusted code execution") is handled by isolation and resource limits, '
                     'not by trusting the input.', GREEN, GREEN_BG))

story.append(PageBreak())

# 7
story.append(P('7. Room state &amp; isolation', 'h1'))
story.append(P('The backend keeps a <font name="Courier">Map</font> of rooms in memory '
               '(<font name="Courier">server/src/rooms.ts</font>). Each room stores its code, selected '
               'language, and the set of connected users. Because state is keyed by room id, content '
               'never leaks between rooms. When the last person leaves, the room is deleted to free '
               'memory.', 'body'))
story.append(callout('Known trade-off (be ready to say this)',
                     'State is in-memory, so it resets if the server restarts. That is the right scope for '
                     'an MVP; the natural next step is a database (Redis/Postgres) for persistence.',
                     AMBER, AMBER_BG))

# 8
story.append(P('8. The frontend, file by file', 'h1'))
story.append(P('A quick map of <font name="Courier">client/src/</font> so you know where everything '
               'lives:', 'body'))
story.append(table([
    ['File', 'What it does'],
    ['pages/LandingPage.tsx', 'Home screen: create or join a room.'],
    ['pages/RoomPage.tsx', 'The editor screen — wires everything together.'],
    ['components/Editor.tsx', 'Monaco wrapper; applies remote edits, themes, copy/paste/clear.'],
    ['components/Header.tsx', 'Room key, copy buttons, presence, language, run, theme picker.'],
    ['components/Terminal.tsx', 'The output panel (run results, stdin, status).'],
    ['hooks/useSocket.ts', 'Creates and tracks the shared Socket.IO connection.'],
    ['hooks/useRoom.ts', 'Join logic + receiving code/language/presence updates.'],
    ['utils/execute.ts', 'Calls the backend /api/execute endpoint.'],
    ['utils/themes.ts', 'App themes + the IDE editor color schemes.'],
], [150, CONTENT_W - 150]))
story.append(P('<b>Custom hooks</b> (<font name="Courier">useSocket</font>, '
               '<font name="Courier">useRoom</font>) bundle reusable logic so components stay small. '
               'This "separation of concerns" is a point worth making in interviews.', 'body'))

# 9
story.append(P('9. The theming system', 'h1'))
story.append(P('Two independent theming layers:', 'body'))
story.extend(bullets([
    '<b>App themes</b> (Aurora, Ocean, Forest, ...): the whole UI re-skins by swapping CSS custom '
    'properties (variables) on the <font name="Courier">&lt;html&gt;</font> element. Tailwind reads '
    'those variables, so every class updates at once.',
    '<b>Editor themes</b> (VS Code, Monokai, Dracula, ...): registered with Monaco so the code colors '
    'match famous IDEs exactly. The default "CodesSaathi" theme is rebuilt from the active app palette.',
]))
story.append(P('Choices persist in <font name="Courier">localStorage</font>, so the app remembers them '
               'next visit. (See <font name="Courier">ThemeProvider.tsx</font> and '
               '<font name="Courier">index.css</font>.)', 'body'))

story.append(PageBreak())

# 10
story.append(P('10. Key concepts you can now explain', 'h1'))
story.append(table([
    ['Concept', 'In CodesSaathi'],
    ['WebSockets', 'Persistent two-way connection for live edits (via Socket.IO).'],
    ['REST API', 'The /api/execute and /api/health HTTP endpoints.'],
    ['Client/server split', 'Separate frontend and backend that talk over the network.'],
    ['CORS', 'Server allows the frontend origin to call it (CLIENT_ORIGIN).'],
    ['Environment variables', 'VITE_SERVER_URL, CLIENT_ORIGIN — config without hardcoding.'],
    ['SPA routing', 'React Router handles /room/:id in the browser; a rewrite serves index.html.'],
    ['Refs / imperative handle', 'RoomPage controls Monaco directly (select all, clear, etc.).'],
    ['Uncontrolled component', 'Monaco owns its text; we sync it carefully to avoid loops.'],
    ['State persistence', 'localStorage remembers theme and "don\'t ask again".'],
], [130, CONTENT_W - 130]))

# 11
story.append(P('11. Interview talking points &amp; Q&amp;A', 'h1'))
story.append(P('<b>Likely questions and crisp answers:</b>', 'h2'))
qa = [
    ('How does real-time editing work?',
     'Each browser holds a Socket.IO (WebSocket) connection. On edit I emit code-change; the server '
     'stores it and broadcasts code-update to the other members of that room only.'),
    ('How do you avoid infinite update loops?',
     'The server broadcasts to everyone except the sender, and on the client a suppress flag stops '
     'programmatically-applied remote edits from being re-broadcast.'),
    ('How do you run untrusted code safely?',
     'I never exec it on the server. The backend proxies the code to Wandbox, a sandbox with CPU, '
     'memory and time limits and process isolation.'),
    ('Why two servers / how is it deployed?',
     'The frontend is static (Vercel), but the backend needs a persistent WebSocket process (Render). '
     'They are linked by environment variables.'),
    ('What would you improve next?',
     'Persistent rooms with a database, live cursors (CRDT/Yjs), accounts, and a self-hosted execution '
     'sandbox.'),
]
for q, a in qa:
    story.append(P(f'<b>Q: {q}</b>', 'co_t'))
    story.append(P(f'A: {a}', 'body'))

story.append(PageBreak())

# 12
story.append(P('12. Glossary', 'h1'))
gloss = [
    ['Term', 'Meaning'],
    ['Frontend', 'The part that runs in the browser (the website you see).'],
    ['Backend', 'The server program that runs behind the scenes.'],
    ['WebSocket', 'A connection that stays open for instant two-way messages.'],
    ['Socket.IO', 'A library that makes WebSockets easier and adds "rooms".'],
    ['REST API', 'HTTP endpoints that take a request and return data (JSON).'],
    ['Component', 'A reusable piece of UI in React.'],
    ['Hook', 'A reusable bit of React logic (names start with "use").'],
    ['Bundle / build', 'Packaging the app into optimized files for the browser.'],
    ['Sandbox', 'An isolated environment where risky code can run safely.'],
    ['Environment variable', 'A setting passed in from outside the code.'],
    ['localStorage', 'Small key-value storage kept in the browser between visits.'],
]
story.append(table(gloss, [130, CONTENT_W - 130]))

# 13
story.append(P('13. What to learn next', 'h1'))
story.append(P('A practical order, building on what this project already taught you:', 'body'))
story.extend(bullets([
    '<b>Solidify JavaScript &amp; TypeScript fundamentals</b> — functions, async/await, types. '
    'Everything else sits on these.',
    '<b>React core</b> — components, props, state, <font name="Courier">useState</font>/'
    '<font name="Courier">useEffect</font>, and why re-renders happen.',
    '<b>How the web talks</b> — HTTP requests, JSON, REST, and then WebSockets.',
    '<b>Node + Express basics</b> — routes, middleware, reading a request, sending a response.',
    '<b>Git &amp; GitHub</b> — commit, branch, push, pull requests (you just made your first commit!).',
    '<b>Deployment &amp; env config</b> — you will reinforce this by deploying this very app.',
    '<b>Then go deeper</b> — databases, authentication, and CRDTs (how Google Docs really syncs).',
]))
story.append(Spacer(1, 8))
story.append(callout('Best way to learn it: change it',
                     'Add a console.log in the code-change handler and watch it fire as you type. Add a '
                     '7th app theme. Change the room-key length. Small edits to working code teach faster '
                     'than any tutorial.', PURPLE, HexColor('#f5f3ff')))
story.append(Spacer(1, 10))
story.append(P('You built a real, full-stack, real-time application. Take the time to make it yours — '
               'then ship it. — Your CodesSaathi guide', 'small'))


doc = SimpleDocTemplate('CodesSaathi-Architecture-Guide.pdf', pagesize=letter,
                        leftMargin=MARGIN, rightMargin=MARGIN, topMargin=60, bottomMargin=56,
                        title='CodesSaathi - Architecture & Learning Guide', author='CodesSaathi')
doc.build(story, onFirstPage=on_cover, onLaterPages=on_page)
print('PDF written: CodesSaathi-Architecture-Guide.pdf')
