#include <emscripten/bind.h>
#include <emscripten/val.h>
#include <string>
#include <cmath>
#include <random>


typedef struct {

  int x;
  int y;
  int elem;     // -1 spawnpoint, 0 empty, 1 p1, 2 p2, 'a' apple, 'd' diamond apple, 'f' freeze apple, 'w' weak p1, 'q' weak p2
  int dir;      // 0 N/A, 'u','d','l','r' for head direction

} Cell;


typedef struct Snake {

  int player;   // can be 'w' or 'q' too
  Cell* cell;
  Snake* next;

} Snake;



int size;

Cell** grid;

Snake* snakes[2];
int states[2];   // -1 respawning, 0 alive, 1+ frozen
int dirs[2];
int lens[2];
int scores[2];

Cell* spawns[6];

bool apples[3];

Cell* updated;

int weak_cnt;


void clearCell(Cell* cell) {
  cell->elem = 0;
  for (int i = 0; i < 6; i++) {
    if (cell == spawns[i]) {
      cell->elem = -1;
    }
  }
}


int initSnake(int num, int u_index) {

  int dir = -num*6 + 120;

  spawns[num*3 - 3] = grid[size/2 + 2*num - 3] + (size/2 + 2*num - 3);
  spawns[num*3 - 2] = grid[size/2 + 2*num - 3] + size/2;
  spawns[num*3 - 1] = grid[size/2 + 2*num - 3] + (size/2 - 2*num + 3);

  spawns[num*3 - 3]->elem = num;
  spawns[num*3 - 2]->elem = num;
  spawns[num*3 - 1]->elem = num;
  spawns[num*3 - 3]->dir = 0;   // the other snake's head can be here
  spawns[num*3 - 2]->dir = 0;
  spawns[num*3 - 1]->dir = dir;

  Snake* tail = new Snake{num, (spawns[num*3 - 3]), nullptr};
  Snake* mid = new Snake{num, (spawns[num*3 - 2]), tail};
  snakes[num-1] = new Snake{num, (spawns[num*3 - 1]), mid};
  states[num-1] = 0;
  dirs[num-1] = dir;

  updated[u_index] = *(tail->cell);
  updated[u_index + 1] = *(mid->cell);
  updated[u_index + 2] = *(snakes[num-1]->cell);

  lens[num-1] = 3;

  return u_index + 3;
}

void init() {

  apples[0] = true;
  apples[1] = false;
  apples[2] = false;

  scores[0] = 0;
  scores[1] = 0;

  weak_cnt = 0;

  grid = new Cell*[size];

  for (int y = 0; y < size; y++) {

    grid[y] = new Cell[size];
    for (int x = 0; x < size; x++) {
      grid[y][x] = {x, y, 0, 0};
    }
  }

  grid[size/2][size/2].elem = 'a';

  initSnake(1, 0);
  initSnake(2, 0);
}


int cleanSnake(int num, int u_index) {
  num--;
  Snake* temp = snakes[num]->next;
  while (temp) {
    if (temp->cell->elem != 2 - num) {   // a respawned snake can be on it
      clearCell(temp->cell);
      updated[u_index] = *(temp->cell);
      u_index++;
    }
    snakes[num]->next = snakes[num]->next->next;
    delete temp;
    temp = snakes[num]->next;
  }
  if (snakes[num]->cell->elem != 2 - num) {   // the head can be in the other snake
    clearCell(snakes[num]->cell);
    snakes[num]->cell->dir = 0;
    updated[u_index] = *(snakes[num]->cell);
    u_index++;
  }
  delete snakes[num];
  return u_index;
}

int unweaken(int u_index) {
  for (int i = 0; i < 2; i++) {
    Snake* temp = snakes[i];
    while (temp) {
      if (temp->player > 'p') {
        temp->player = i + 1;
        temp->cell->elem = i + 1;
        updated[u_index] = *(temp->cell);
        u_index++;
      }
      temp = temp->next;
    }
  }
  return u_index;
}

// cuts off a snake from the bitten segment to its tail
int bite(int elem, Cell* cell, int u_index) {
  int num = ('w' - elem)/6;
  Snake* temp = snakes[num];
  while (temp->next && temp->next->cell != cell) {
    temp = temp->next;
  }
  while (temp->next) {
    Snake* to_free = temp->next;
    temp->next = to_free->next;

    if (to_free->cell != snakes[0]->cell && to_free->cell != snakes[1]->cell) {
      clearCell(to_free->cell);
      updated[u_index] = *(to_free->cell);
      u_index++;
    }
    delete to_free;
    lens[num]--;
  }
  if (temp->player < 'p') {   // the whole weak part was bitten off
    weak_cnt = 0;
  }
  return u_index;
}

void clean() {

  cleanSnake(1, 0);
  cleanSnake(2, 0);

  for (int i = 0; i < size; i++) {
    delete[] grid[i];
  }
  delete[] grid;

  delete[] updated;
}


void handleEvent(std::string key) {
  if (key.substr(0, 5) == "Arrow") {
    dirs[0] = key[5] + 32;
  } else if (key == "w") {
    dirs[1] = 'u';
  } else if (key == "a") {
    dirs[1] = 'l';
  } else if (key == "s") {
    dirs[1] = 'd';
  } else if (key == "d") {
    dirs[1] = 'r';
  }
}


// one frame, called by Multisnake.jsx, returns how many cells were updated
int loop() {
  int u_index = 0;
  int freeze = 0;
  int weaken = 0;

  if (weak_cnt == 1) {
    u_index = unweaken(u_index);
  }
  if (weak_cnt > 0) {
    weak_cnt--;
  }

  // move snakes
  for (int i = 0; i < 2; i++) {
    if (states[i] > 0) {
      states[i]--;
    } else {
      int d = snakes[i]->cell->dir;
      if (dirs[i] + d == 'u' + 'd' || dirs[i] + d == 'l' + 'r') {   // can't turn around
        dirs[i] = d;
      }

      int x = snakes[i]->cell->x;
      int y = snakes[i]->cell->y;
      if (dirs[i] == 'r') {
        x = (x + 1) % size;
      } else if (dirs[i] == 'l') {
        x = (x == 0) ? (size - 1) : (x - 1);
      } else if (dirs[i] == 'u') {
        y = (y == 0) ? (size - 1) : (y - 1);
      } else if (dirs[i] == 'd') {
        y = (y + 1) % size;
      }

      Snake* temp = snakes[i];
      Snake prev = *temp;
      int elem = grid[y][x].elem;

      if (elem == 2 - i && states[1-i] > 0) { // if other snake frozen
        states[i] = -1;
        if (i == 0) {
          states[1]--;
        }
        break;
      }

      temp->cell = grid[y] + x;
      if (elem != 2 - i && snakes[1-i]->cell != temp->cell) {   // the other snake keeps its cell
        temp->cell->elem = i + 1;
        temp->cell->dir = dirs[i];
      }

      updated[u_index] = *(temp->cell);
      u_index++;

      prev.cell->dir = 0;
      updated[u_index] = *(prev.cell);
      u_index++;

      Snake* last = temp;
      temp = temp->next;
      while (temp) {
        Snake next = *temp;
        temp->cell = prev.cell;
        if (temp->cell->elem != temp->player) {
          temp->cell->elem = temp->player;
          updated[u_index] = *(temp->cell);
          u_index++;
        }
        prev = next;
        last = temp;
        temp = temp->next;
      }

      if ((elem == i + 1 && snakes[i]->cell != prev.cell) || (i == 1 && (elem == 1 || snakes[0]->cell == snakes[1]->cell))) {   // hit itself (not where its tail was), or p2 hit p1
        states[i] = -1;
        scores[1-i]++;
      } else if (elem > 'p') {   // hit a weak section
        u_index = bite(elem, snakes[i]->cell, u_index);
      }

      if (elem > 2 && elem < 'p') {   // grow if apple
        last->next = new Snake{i+1, prev.cell, nullptr};
        prev.cell->elem = i + 1;
        lens[i]++;
      } else {
        clearCell(prev.cell);
        for (int j = 0; j < 2; j++) {
          if (snakes[j]->cell == prev.cell && states[j] != -1) {   // a head moved to where the tail was
            prev.cell->elem = j + 1;
            prev.cell->dir = dirs[j];
          }
        }
      }
      updated[u_index] = *(prev.cell);
      u_index++;

      if (elem > 'p') {   // biting its own weak part can clear the head's cell
        snakes[i]->cell->elem = i + 1;
        updated[u_index] = *(snakes[i]->cell);
        u_index++;
      }

      // apples
      if (elem == 'a') {
        apples[0] = false;
      } else if (elem == 'd') {
        weaken = 2 - i;
        apples[1] = false;
      } else if (elem == 'f') {
        freeze = 2 - i;
        apples[2] = false;
      }
    }
  }

  // snake collisions
  if (states[0] != -1 && (snakes[0]->cell->elem == 2 || snakes[0]->cell == snakes[1]->cell)) {   // p1 hit p2
    states[0] = -1;
    scores[1]++;
  } else if (states[0] != -1 && snakes[0]->cell->elem == 'q') {   // p2's weak part moved under p1
    u_index = bite('q', snakes[0]->cell, u_index);
    snakes[0]->cell->elem = 1;
    snakes[0]->cell->dir = dirs[0];
    updated[u_index] = *(snakes[0]->cell);
    u_index++;
  }
  for (int i = 0; i < 2; i++) {
    if (states[i] == -1) {
      weaken = 0;
      if (freeze == 2-i) {
        freeze = 0;
      }
      u_index = cleanSnake(i+1, u_index);
      for (int j = i*3; j < i*3 + 3; j++) {
        if (spawns[j]->elem == 2 - i || spawns[j]->elem == 125 - 6*(2-i)) {   // the other snake, or its weak part
          states[1-i] = -1;
        }
      }
      u_index = initSnake(i+1, u_index);
      states[i] = 0;
    }
  }
  if (states[0] == -1) {
    weaken = 0;
    if (freeze == 2) {
      freeze = 0;
    }
    u_index = cleanSnake(1, u_index);
    u_index = initSnake(1, u_index);
    states[0] = 0;
  }

  // apple effects
  if (freeze) {

    int amt = scores[freeze-1] - scores[2-freeze];
    amt = (amt > 0) ? (amt) : (0);
    double min = (double) size / (double) 5;
    states[freeze-1] = std::floor(std::log(amt + 1) + min) + 1;
    freeze = 0;
  }
  if (weaken) {

    int amt = scores[weaken-1] - scores[2-weaken];
    amt = (amt > 0) ? (amt) : (0);
    double min = (double) size / (double) 5;
    int num = std::floor(2 * std::log(amt + 1) + min - 1);
    num = lens[weaken-1] - num;
    num = (num > 3) ? (num) : (3);

    weak_cnt = std::floor(std::log(amt + 1) + min) + 1;

    int i = 0;
    Snake* temp = snakes[weaken-1];
    while (temp && i < num) {
      temp = temp->next;
      i++;
    }
    while (temp) {
      temp->player = 125 - 6*weaken;
      temp->cell->elem = 125 - 6*weaken;
      updated[u_index] = *(temp->cell);
      u_index++;
      temp = temp->next;
    }
    weaken = 0;
  }

  // apple spawning
  std::random_device rd;
  std::mt19937 gen(rd());
  for (int i = 0; i < 3; i++) {
    if (!apples[i] && !(i == 1 && weak_cnt > 0) && !(i == 2 && states[0] + states[1] > 0)) {
      std::uniform_int_distribution<> prob(-5, i*4);

      if (prob(gen) < -3) {
        std::uniform_int_distribution<> dist(0, size - 1);
        int x = dist(gen);
        int y = dist(gen);
        if (grid[y][x].elem == 0) {
          grid[y][x].elem = i*3 + 97 - (i/2);
          apples[i] = true;
          updated[u_index] = grid[y][x];
          u_index++;
        }
      }
    }
  }

  return u_index;
}


// starts a new game (after clean() if one was running). returns how many cells were updated (all of them)
int play(int new_size) {

  size = new_size;

  updated = new Cell[10*size*size + 20];   // enough for the most cells one move can change

  init();

  for (int i = 0; i < size; i++) {
    for (int j = 0; j < size; j++) {
      updated[size*i + j] = grid[i][j];
    }
  }

  return size * size;
}


emscripten::val getUpdated(int n) {
  emscripten::val cells = emscripten::val::array();
  for (int i = 0; i < n; i++) {
    cells.call<void>("push", updated[i]);
  }
  return cells;
}

int getScore(int num) {
  return scores[num-1];
}

int getState(int num) {
  return states[num-1];
}


EMSCRIPTEN_BINDINGS(snake) {
  emscripten::value_object<Cell>("Cell")
    .field("x", &Cell::x)
    .field("y", &Cell::y)
    .field("elem", &Cell::elem)
    .field("dir", &Cell::dir);

  emscripten::function("play", &play);
  emscripten::function("loop", &loop);
  emscripten::function("clean", &clean);
  emscripten::function("handleEvent", &handleEvent);
  emscripten::function("getUpdated", &getUpdated);
  emscripten::function("getScore", &getScore);
  emscripten::function("getState", &getState);
}
