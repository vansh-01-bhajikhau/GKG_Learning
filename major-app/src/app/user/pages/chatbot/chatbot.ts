import { Component, ElementRef, ViewChild } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatbotService } from '../../../services/chatbot-service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  templateUrl: './chatbot.html',
  styleUrls: ['./chatbot.css'],
  imports: [FormsModule, NgFor, NgIf]
})
export class ChatbotComponent {

  @ViewChild('chatBody') chatBody!: ElementRef;

  isOpen = false;
  userMessage = "";
  lastTopic = "";

  constructor(private chatbotService: ChatbotService) { }

  messages: any[] = [
    { sender: "Bot", text: "Hello 👋 Welcome to GKG Learning! 🎓<br>How can I help you?" }
  ];

  quickReplies = [
    "Available courses",
    "How to enroll",
    "Price",
    "Certificates"
  ];

  toggleChat() {
    this.isOpen = !this.isOpen;
  }

  sendQuickReply(msg: string) {
    this.userMessage = msg;
    this.sendMessage();
  }

  sendMessage() {
    if (!this.userMessage.trim()) return;

    const userText = this.userMessage;

    // Add user message
    this.messages.push({ sender: "You", text: userText });

    // Typing effect
    const typing = { sender: "Bot", text: "Typing..." };
    this.messages.push(typing);

    this.userMessage = "";
    this.scrollToBottom();

    // 🔥 CALL BACKEND API
    this.chatbotService.sendMessage(userText).subscribe({
      next: (res) => {
        this.messages.pop(); // remove typing

        this.messages.push({
          sender: "Bot",
          text: res.reply
        });

        this.scrollToBottom();
      },
      error: () => {
        this.messages.pop();

        this.messages.push({
          sender: "Bot",
          text: "⚠️ Server error. Please try again."
        });

        this.scrollToBottom();
      }
    });
  }


  scrollToBottom() {
    setTimeout(() => {
      if (this.chatBody) {
        this.chatBody.nativeElement.scrollTop =
          this.chatBody.nativeElement.scrollHeight;
      }
    }, 100);
  }

  formatMessage(text: string) {
    return text.replace(/\n/g, '<br>');
  }
}