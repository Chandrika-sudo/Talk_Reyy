const chatForm = document.getElementById('chat-form');
const chatMessages = document.getElementById('messages'); // ← updated id
const roomName = document.getElementById('room-name');
const userList = document.getElementById('users');

// Get username and room from URL
const { username, room } = Qs.parse(location.search, {
  ignoreQueryPrefix: true,
});

const socket = io();

// Join chatroom
socket.emit('joinRoom', { username, room });

// Get room and users
socket.on('roomUsers', ({ room, users }) => {
  outputRoomName(room);
  outputUsers(users);
});

// Message from server
socket.on('message', (message) => {
  outputMessage(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
});

// Message submit
chatForm.addEventListener('submit', (e) => {
  e.preventDefault();

  let msg = e.target.elements.msg.value.trim();
  if (!msg) return false;

  socket.emit('chatMessage', msg);

  e.target.elements.msg.value = '';
  e.target.elements.msg.focus();
});

// Output message to DOM
function outputMessage(message) {
  const div = document.createElement('div');

  // Bot messages styled differently
  const isBot = message.username === 'ChatCord Bot';
  div.classList.add('message');
  if (isBot) div.classList.add('bot-message');

  // Meta line (name + time)
  const meta = document.createElement('div');
  meta.classList.add('meta');

  const nameSpan = document.createElement('span');
  nameSpan.innerText = message.username;

  const timeSpan = document.createElement('span');
  timeSpan.innerText = message.time;

  meta.appendChild(nameSpan);
  meta.appendChild(timeSpan);

  // Message text
  const p = document.createElement('p');
  p.innerText = message.text;

  if (!isBot) div.appendChild(meta); // bot messages skip name/time
  div.appendChild(p);

  chatMessages.appendChild(div);
}

// Add room name to DOM
function outputRoomName(room) {
  roomName.innerText = room;
}

// Add users to DOM
function outputUsers(users) {
  userList.innerHTML = '';
  users.forEach((user) => {
    const li = document.createElement('li');
    li.innerText = user.username;
    userList.appendChild(li);
  });
}