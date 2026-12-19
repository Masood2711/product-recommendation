
import React from "react";
import "./index.css";
import { Routes, Route } from "react-router-dom";
import History from "./History";
import sampleProductData from "./aiData/sampleProductData.json";
import sampleData from "./aiData/sampleData.json";
import { useState, useEffect  } from "react";
import { Link } from "react-router-dom";

function Home() {
    const [messages, setMessages] = useState(() => {
      const savedMessages = localStorage.getItem("chatMessages");
    
      return savedMessages ? JSON.parse(savedMessages) : [];
    });
    const [budgetOptions, setBudgetOptions] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState("");
    const [inputValue, setInputValue] = useState("");
    const [rating, setRating] = useState(0);
    const [feedback, setFeedback] = useState("");

    const [feedbackOpen, setFeedbackOpen] = useState(null);
    const [responseRatings, setResponseRatings] = useState({});
    const [responseComments, setResponseComments] = useState({});
    const [darkMode, setDarkMode] = useState(() => {
      return localStorage.getItem("darkMode") === "true";
    });
    const toggleTheme = () => {
      const newTheme = !darkMode;
    
      setDarkMode(newTheme);
      localStorage.setItem("darkMode", String(newTheme));
    };

    const [history, setHistory] = useState(() => {
      const savedHistory = localStorage.getItem("chatHistory");
    
      return savedHistory ? JSON.parse(savedHistory) : [];
    });
    const handleProductClick = (product) => {
      const selectedItem = sampleData.find(
        (item) => item.question === product
      );
    
      if (selectedItem) {
        setSelectedProduct(product);
    
        const budgetText = selectedItem.response.match(/\((.*?)\)/)?.[1];
    
        const budgets = budgetText ? budgetText.split(", ") : [];
    
        setBudgetOptions(budgets);
    
        setMessages([
          ...messages,
          { type: "user", text: product },
          { type: "bot", text: `Please select your budget (${budgetText})` }
        ]);
      }
    };

    const handleBudgetClick = (budget) => {
      const searchKey = `${selectedProduct} ${budget}`;
    
      const recommendation = sampleProductData.find(
        (item) => item.question === searchKey
      );
    
      if (recommendation) {
        setMessages((previousMessages) => [
          ...previousMessages,
          { type: "user", text: budget },
          {
            type: "bot",
            products: recommendation.response.slice(1).map((item) => {
              const parts = item.split(", Link: ");
          
              return {
                name: parts[0],
                url: parts[1]
              };
            })
          }
        ]);
    
        setBudgetOptions([]);
      }
    };

    const handleSave = () => {
      if (messages.length === 0) {
        alert("There is no conversation to save!");
        return;
      }
    
      const conversation = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        messages: messages,
        rating: rating,
        feedback: feedback,
        responseRatings: responseRatings,
        responseComments: responseComments
      };
    
      const updatedHistory = [...history, conversation];
    
      setHistory(updatedHistory);
    
      localStorage.setItem(
        "chatHistory",
        JSON.stringify(updatedHistory)
      );
    
      alert("Conversation saved successfully!");
    };
    const handleAsk = (event) => {
      event.preventDefault();
    
      const query = inputValue.trim();
    
      if (!query) return;
    
      const product = sampleData.find(
        (item) => item.question.toLowerCase() === query.toLowerCase()
      );
    
      if (product) {
        handleProductClick(product.question);
      } else {
        setMessages((previousMessages) => [
          ...previousMessages,
          { type: "user", text: query },
          {
            type: "bot",
            text: "Sorry, I did not understand your query!"
          }
        ]);
      }
    
      setInputValue("");
    };

    const handleNewSuggestion = () => {
      setMessages([]);
      setBudgetOptions([]);
      setSelectedProduct("");
      setInputValue("");
    
      localStorage.removeItem("chatMessages");
    };

    useEffect(() => {
      localStorage.setItem("chatMessages", JSON.stringify(messages));
    }, [messages]);
  return (
    <div className={`app-container ${darkMode ? "dark-mode" : ""}`}>
      {/* Sidebar */}
      <aside className="sidebar">
        <h2>Shopping AI</h2>

        <Link
          to="/"
          className="new-chat"
          onClick={handleNewSuggestion}
        >
          Want new suggestion?
        </Link>

        <h3>Previous Suggestions</h3>

        <div className="history-list">
          {history.map((conversation) => (
            <div className="history-item" key={conversation.id}>
              {conversation.date}
            </div>
          ))}
        </div>

        <Link to="/history" className="history-link">
          View All History
        </Link>
      </aside>

      {/* Main Chat Area */}
      <main className="chat-container">
        <header className="chat-header">
          <h1>Product Recommendation AI</h1>
          <p>Your personal shopping assistant</p>
          <button type="button" onClick={toggleTheme}>
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>
        </header>

        <section className="chat-content">
            {messages.map((message, index) => (
                <div
                  key={index}
                  className={
                    message.type === "user" ? "user-message" : "bot-message"
                  }
                >
                  {message.text && <p>{message.text}</p>}

                  {message.products &&
                    message.products.map((product) => (
                      <p key={product.name}>
                        <a href={product.url} target="_blank" rel="noreferrer">
                          {product.name}
                        </a>
                      </p>
                    ))}
                  {message.type === "bot" && (
                    <div className="message-feedback">
                      <button
                        type="button"
                        onClick={() =>
                          setFeedbackOpen({ index, type: "positive" })
                        }
                      >
                        👍
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setFeedbackOpen({ index, type: "negative" })
                        }
                      >
                        👎
                      </button>
                      {feedbackOpen?.index === index && (
                        <div className="response-feedback">
                          {feedbackOpen.type === "positive" ? (
                            <>
                              <p>How would you rate this response?</p>

                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  type="button"
                                  key={star}
                                  onClick={() =>
                                    setResponseRatings((previous) => ({
                                      ...previous,
                                      [index]: star
                                    }))
                                  }
                                >
                                  {responseRatings[index] >= star ? "★" : "☆"}
                                </button>
                              ))}
                            </>
                          ) : (
                            <>
                              <p>What could be improved?</p>

                              <textarea
                                placeholder="Write your feedback..."
                                value={responseComments[index] || ""}
                                onChange={(event) =>
                                  setResponseComments((previous) => ({
                                    ...previous,
                                    [index]: event.target.value
                                  }))
                                }
                              />
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => setFeedbackOpen(null)}
                          >
                            Submit
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            {budgetOptions.map((budget) => (
                <button
                  key={budget}
                  className="product-button"
                  onClick={() => handleBudgetClick(budget)}
                >
                  {budget}
                </button>
              ))}

            {messages.length > 0 && (
              <div className="rating-section">
                <h3>Rate your experience</h3>

                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={rating >= star ? "star selected" : "star"}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <textarea
                  placeholder="Please share your feedback..."
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                />
              </div>
            )}
          <div className="bot-message">
            <h3>Hello! Welcome 👋</h3>
            <p>
              I can help you find the best products.
              What are you looking for today?
            </p>
          </div>

          <div className="product-options">
            {["Jeans", "Smartphone", "Laptop", "T-Shirt"].map(
              (product) => (
                <button
                    key={product}
                    className="product-button"
                    onClick={() => handleProductClick(product)}
                >
                    {product}
                </button>
              )
            )}
          </div>
        </section>

        <form className="chat-input" onSubmit={handleAsk}>
          <input
            type="text"
            placeholder="Please tell me about your query!"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
          />

          <button type="submit">Ask</button>
          <button type="button" onClick={handleSave}>
            Save
          </button>
        </form>
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/history" element={<History />} />
    </Routes>
  );
}

export default App;


