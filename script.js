// Example: Add smooth scroll or animations later
console.log("Welcome to StartUp Connect!");

// -------------------- SIGNUP --------------------
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const existingUser = users.find((user) => user.email === email);

    if (existingUser) {
      alert("Email already registered! Please login.");
      return;
    }

    users.push({ name, email, password, role });
    localStorage.setItem("users", JSON.stringify(users));
    alert("Account created successfully!");
    window.location.href = "login.html";
  });
}

// -------------------- LOGIN --------------------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const validUser = users.find(
      (u) => u.email === email && u.password === password
    );

    if (!validUser) {
      alert("Invalid credentials!");
      return;
    }

    localStorage.setItem("loggedInUser", JSON.stringify(validUser));
    alert(`Welcome back, ${validUser.name}!`);

    if (validUser.role === "student") {
      window.location.href = "student-dashboard.html";
    } else {
      window.location.href = "mentor-dashboard.html";
    }
  });
}

// -------------------- LOGOUT --------------------
const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("loggedInUser");
    window.location.href = "../index.html";
  });
}

// -------------------- STUDENT DASHBOARD --------------------
if (window.location.pathname.includes("student-dashboard.html")) {
  if (!loggedInUser || loggedInUser.role !== "student") {
    window.location.href = "login.html";
  }

  document.getElementById("studentName").textContent = loggedInUser.name;

  const users = JSON.parse(localStorage.getItem("users")) || [];
  const mentors = users.filter((u) => u.role === "mentor");

  const mentorList = document.getElementById("mentorList");
  mentorList.innerHTML = mentors.length
    ? mentors
        .map(
          (mentor) => `
      <div class="card">
        <h4>${mentor.name}</h4>
        <p>${mentor.email}</p>
        <button class="btn connect-btn" data-email="${mentor.email}">Connect</button>
      </div>`
        )
        .join("")
    : "<p>No mentors available yet.</p>";

  mentorList.addEventListener("click", (e) => {
    if (e.target.classList.contains("connect-btn")) {
      const mentorEmail = e.target.getAttribute("data-email");
      const connections = JSON.parse(localStorage.getItem("connections")) || [];
      connections.push({
        student: loggedInUser.email,
        mentor: mentorEmail,
        status: "pending",
      });
      localStorage.setItem("connections", JSON.stringify(connections));
      alert("Connection request sent!");
    }
  });

  // -------------------- STEP 4: Connect Chat Button --------------------
  const connections = JSON.parse(localStorage.getItem("connections")) || [];
  const acceptedConnections = connections.filter(
    (c) => c.student === loggedInUser.email && c.status === "accepted"
  );

  const acceptedSection = document.getElementById("acceptedConnections");
  if (acceptedConnections.length > 0 && acceptedSection) {
    acceptedSection.innerHTML = "<h3>Accepted Mentors:</h3>";
    acceptedConnections.forEach((conn) => {
      const mentor = users.find((u) => u.email === conn.mentor);
      const div = document.createElement("div");
      div.innerHTML = `
        <p>${mentor.name} (${mentor.email})</p>
        <button class="btn chat-btn" data-email="${mentor.email}">Chat</button>
      `;
      acceptedSection.appendChild(div);
    });

    acceptedSection.addEventListener("click", (e) => {
      if (e.target.classList.contains("chat-btn")) {
        const chatPartner = e.target.getAttribute("data-email");
        localStorage.setItem("chatPartner", chatPartner);
        window.location.href = "chat.html";
      }
    });
  }
}

// -------------------- MENTOR DASHBOARD --------------------
if (window.location.pathname.includes("mentor-dashboard.html")) {
  if (!loggedInUser || loggedInUser.role !== "mentor") {
    window.location.href = "login.html";
  }

  document.getElementById("mentorName").textContent = loggedInUser.name;

  const connections = JSON.parse(localStorage.getItem("connections")) || [];
  const users = JSON.parse(localStorage.getItem("users")) || [];

  const requests = connections.filter(
    (c) => c.mentor === loggedInUser.email && c.status === "pending"
  );

  const connectionRequests = document.getElementById("connectionRequests");
  connectionRequests.innerHTML = requests.length
    ? requests
        .map((req) => {
          const student = users.find((u) => u.email === req.student);
          return `
        <div class="card">
          <h4>${student.name}</h4>
          <p>${student.email}</p>
          <button class="btn accept-btn" data-email="${student.email}">Accept</button>
        </div>`;
        })
        .join("")
    : "<p>No new connection requests.</p>";

  connectionRequests.addEventListener("click", (e) => {
    if (e.target.classList.contains("accept-btn")) {
      const studentEmail = e.target.getAttribute("data-email");
      let connections = JSON.parse(localStorage.getItem("connections")) || [];
      connections = connections.map((c) =>
        c.student === studentEmail && c.mentor === loggedInUser.email
          ? { ...c, status: "accepted" }
          : c
      );
      localStorage.setItem("connections", JSON.stringify(connections));
      alert("Connection accepted!");
      window.location.reload();
    }
  });

  // -------------------- STEP 4: Connect Chat Button --------------------
  const acceptedConnectionsMentor = connections.filter(
    (c) => c.mentor === loggedInUser.email && c.status === "accepted"
  );

  const acceptedSectionMentor = document.getElementById("acceptedConnections");
  if (acceptedConnectionsMentor.length > 0 && acceptedSectionMentor) {
    acceptedSectionMentor.innerHTML = "<h3>Accepted Students:</h3>";
    acceptedConnectionsMentor.forEach((conn) => {
      const student = users.find((u) => u.email === conn.student);
      const div = document.createElement("div");
      div.innerHTML = `
        <p>${student.name} (${student.email})</p>
        <button class="btn chat-btn" data-email="${student.email}">Chat</button>
      `;
      acceptedSectionMentor.appendChild(div);
    });

    acceptedSectionMentor.addEventListener("click", (e) => {
      if (e.target.classList.contains("chat-btn")) {
        const chatPartner = e.target.getAttribute("data-email");
        localStorage.setItem("chatPartner", chatPartner);
        window.location.href = "chat.html";
      }
    });
  }
}

// -------------------- LIVE CHAT WITH SOCKET.IO --------------------
if (window.location.pathname.includes("chat.html")) {
  const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
  if (!loggedInUser) window.location.href = "login.html";

  const chatPartnerEmail = localStorage.getItem("chatPartner");
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const chatPartner = users.find((u) => u.email === chatPartnerEmail);

  document.getElementById("chatPartner").textContent = chatPartner.name;

  const chatBox = document.getElementById("chatBox");
  const messageInput = document.getElementById("messageInput");
  const sendBtn = document.getElementById("sendBtn");

  const socket = io("http://localhost:3000");

  const roomId = [loggedInUser.email, chatPartner.email].sort().join("_");
  socket.emit("joinRoom", roomId);

  socket.on("chatMessage", (data) => {
    const div = document.createElement("div");
    div.classList.add("message");
    div.classList.add(data.sender === loggedInUser.email ? "sent" : "received");
    div.textContent = data.text;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
  });

  sendBtn.addEventListener("click", () => {
    const text = messageInput.value.trim();
    if (!text) return;

    socket.emit("chatMessage", {
      sender: loggedInUser.email,
      text,
      roomId,
    });

    messageInput.value = "";
  });

  document.getElementById("videoCallBtn").addEventListener("click", () => {
    alert("Video call (WebRTC) feature coming soon!");
  });
}
