# **Lo-Fi Study Room 🎧**

A cozy, retro-styled productivity application designed to help you focus. This app combines a Pomodoro timer, task management, and a generative audio engine to create the perfect study atmosphere directly in your browser.

## **✨ Features**

* **🍅 Pomodoro Timer**: Fully customizable timer with presets for Focus sessions, Short Breaks, and Long Breaks.  
* **🌊 Generative Audio Engine**: Uses the Web Audio API to synthesize high-quality nature sounds (Rain, Wind, Focus Drone) in real-time. No external audio files required.  
* **📻 Integrated Radio**: Built-in player for popular Lo-Fi and Synthwave beats.  
* **🎨 Dynamic Scenery**: Switch between beautiful, animated HTML5 Canvas backgrounds:  
  * *Pixel Window* (Day/Night cycle)  
  * *Neon City* (Cyberpunk vibe)  
  * *Night Train* (Moving scenery)  
  * *Zen Mode* (Breathing exercises)  
* **📝 Task List**: A simple, floating to-do list to track your goals for the session.

## **🛠️ Tech Stack**

* **Frontend**: React, Vite  
* **Styling**: Tailwind CSS  
* **Graphics**: HTML5 Canvas API  
* **Audio**: Web Audio API (Oscillators & Noise Buffers)  
* **Icons**: Lucide React  
* **Backend**: Firebase

## **🚀 Getting Started**

Follow these steps to run the project locally.

### **1\. Clone the repository**

git clone \[https://github.com/wardasanam/LOFI-STUDY-ROOM.git\](https://github.com/wardasanam/LOFI-STUDY-ROOM.git)  
cd LOFI-STUDY-ROOM

### **2\. Install Dependencies**

npm install

### **3\. Environment Setup**

This project requires a Firebase configuration to run. Create a .env file in the root directory of your project:

touch .env

Paste your configuration keys inside:

VITE\_FIREBASE\_API\_KEY=your\_api\_key  
VITE\_FIREBASE\_AUTH\_DOMAIN=your\_project.firebaseapp.com  
VITE\_FIREBASE\_PROJECT\_ID=your\_project\_id  
VITE\_FIREBASE\_STORAGE\_BUCKET=your\_project.firebasestorage.app  
VITE\_FIREBASE\_MESSAGING\_SENDER\_ID=your\_sender\_id  
VITE\_FIREBASE\_APP\_ID=your\_app\_id

### **4\. Run the Development Server**

npm run dev

Open your browser and navigate to http://localhost:5173.

## **🤝 Contributing**

Contributions are welcome\! Please feel free to submit a Pull Request.

## **📄 License**

This project is open source and available under the [MIT License](https://www.google.com/search?q=LICENSE).