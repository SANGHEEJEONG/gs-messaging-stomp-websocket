let stompClient = null;
let currentRole = null;
let currentUsername = null;

const stompClientInstance = new StompJs.Client({
    brokerURL: 'ws://localhost:8080/gs-guide-websocket'
});

stompClientInstance.onConnect = (frame) => {
    setConnected(true);
    console.log('Connected: ' + frame);

    // Subscribe to all messages (everyone can see)
    stompClientInstance.subscribe('/topic/all', (message) => {
        showMessage(JSON.parse(message.body), 'ALL');
    });

    // Subscribe to team-specific messages based on role
    if (currentRole === 'POLICE') {
        stompClientInstance.subscribe('/topic/police', (message) => {
            showMessage(JSON.parse(message.body), 'POLICE');
        });
    } else if (currentRole === 'THIEF') {
        stompClientInstance.subscribe('/topic/thief', (message) => {
            showMessage(JSON.parse(message.body), 'THIEF');
        });
    }
};

stompClientInstance.onWebSocketError = (error) => {
    console.error('Error with websocket', error);
};

stompClientInstance.onStompError = (frame) => {
    console.error('Broker reported error: ' + frame.headers['message']);
    console.error('Additional details: ' + frame.body);
};

function setConnected(connected) {
    $("#connect").prop("disabled", connected);
    $("#disconnect").prop("disabled", !connected);
    $("#send").prop("disabled", !connected);
    $("#username").prop("disabled", connected);
    $("#role").prop("disabled", connected);

    if (connected) {
        $("#conversation").show();
        $("#message").focus();
    } else {
        $("#conversation").hide();
    }
    $("#messages").html("");
}

function connect() {
    currentUsername = $("#username").val().trim();
    currentRole = $("#role").val();

    if (!currentUsername) {
        alert("Please enter your name!");
        return;
    }

    stompClient = stompClientInstance;
    stompClient.activate();
}

function disconnect() {
    if (stompClient !== null) {
        stompClient.deactivate();
    }
    setConnected(false);
    currentUsername = null;
    currentRole = null;
    console.log("Disconnected");
}

function sendMessage() {
    const messageContent = $("#message").val().trim();
    const chatType = $("#chatType").val();

    if (!messageContent) {
        alert("Please enter a message!");
        return;
    }

    const chatMessage = {
        sender: currentUsername,
        content: messageContent,
        role: currentRole,
        type: chatType
    };

    stompClient.publish({
        destination: "/app/chat",
        body: JSON.stringify(chatMessage)
    });

    $("#message").val('');
}

function showMessage(message, channel) {
    let badge = '';
    let style = '';

    if (channel === 'ALL') {
        badge = '<span class="badge" style="background-color: #5bc0de;">ALL</span>';
        style = 'background-color: #f0f8ff;';
    } else if (channel === 'POLICE') {
        badge = '<span class="badge" style="background-color: #0275d8;">POLICE</span>';
        style = 'background-color: #e7f3ff;';
    } else if (channel === 'THIEF') {
        badge = '<span class="badge" style="background-color: #d9534f;">THIEF</span>';
        style = 'background-color: #ffe7e7;';
    }

    const messageHtml = `<tr style="${style}">
        <td>
            ${badge}
            <strong>${escapeHtml(message.sender)}</strong>:
            ${escapeHtml(message.content)}
        </td>
    </tr>`;

    $("#messages").append(messageHtml);
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
}

$(function () {
    $("form").on('submit', (e) => e.preventDefault());
    $("#connect").click(() => connect());
    $("#disconnect").click(() => disconnect());
    $("#send").click(() => sendMessage());
    $("#message").keypress((e) => {
        if (e.which === 13) {
            sendMessage();
            return false;
        }
    });

    $("#conversation").hide();
});
