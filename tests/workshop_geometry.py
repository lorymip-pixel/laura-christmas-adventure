from collections import deque

# Mirrors the workshop collision rectangles in js/game.js. The player collision
# footprint is approximated by inflating each obstacle by half the body size.
WALLS = [
    (0, 0, 640, 8), (0, 392, 640, 8), (0, 0, 8, 270),
    (0, 365, 8, 35), (632, 0, 8, 400),
    (28, 55, 128, 172), (168, 118, 145, 112),
    (472, 55, 91, 178), (566, 126, 70, 111),
    (47, 354, 111, 46), (555, 350, 82, 50),
]
OBSTACLES = [(x-11, y-6, x+w+11, y+h+6) for x,y,w,h in WALLS]

def free(x, y):
    return 12 <= x <= 628 and 7 <= y <= 393 and not any(a <= x <= c and b <= y <= d for a,b,c,d in OBSTACLES)

def reachable(start, target):
    q=deque([start]); seen={start}
    while q:
        x,y=q.popleft()
        if abs(x-target[0]) <= 16 and abs(y-target[1]) <= 16: return True
        for dx,dy in ((8,0),(-8,0),(0,8),(0,-8)):
            p=(x+dx,y+dy)
            if p not in seen and free(*p): seen.add(p); q.append(p)
    return False

start=(320,325)
checks={
    'Santa raggiungibile': (370,300),
    'Nocciolo raggiungibile': (205,300),
    'cassetto del registro raggiungibile': (275,244),
    'uscita a sinistra raggiungibile': (22,315),
}
for label, target in checks.items():
    assert reachable(start,target), f'FAIL: {label}'
    print('PASS:',label)
print('PASS: nessun ostacolo rettangolare chiude il corridoio verso l’uscita')
