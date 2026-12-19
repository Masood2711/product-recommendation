import React, { useState } from "react";
import { Link } from "react-router-dom";

function History() {
  const [history] = useState(() => {
    const savedHistory = localStorage.getItem("chatHistory");
    return savedHistory ? JSON.parse(savedHistory) : [];
  });
  const [ratingFilter, setRatingFilter] = useState("all");
  const filteredHistory = history.filter((conversation) => {
    if (ratingFilter === "all") {
      return true;
    }
  
    return conversation.rating === Number(ratingFilter);
  });

  return (
    <div className="chat-container">
      <h1>Previous Suggestions</h1>
      <label htmlFor="ratingFilter">Filter by rating: </label>

      <select
        id="ratingFilter"
        value={ratingFilter}
        onChange={(event) => setRatingFilter(event.target.value)}
      >
        <option value="all">All Ratings</option>
        <option value="5">5 Stars</option>
        <option value="4">4 Stars</option>
        <option value="3">3 Stars</option>
        <option value="2">2 Stars</option>
        <option value="1">1 Star</option>
      </select>

      <Link to="/">← Back to Chat</Link>

      {history.length === 0 ? (
        <p>No saved conversations yet.</p>
      ) : (
        filteredHistory.map((conversation) => (
          <div className="bot-message" key={conversation.id}>
            <h3>{conversation.date}</h3>

            {conversation.messages.map((message, index) => (
              <p key={index}>
                <strong>
                  {message.type === "user" ? "You: " : "Bot: "}
                </strong>

                {message.text}

                {message.products &&
                  message.products.map((product) => (
                    <span key={product.name}>
                      <br />
                      <a
                        href={product.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {product.name}
                      </a>
                    </span>
                  ))}
                  {conversation.rating > 0 && (
                      <p>Overall Rating: {conversation.rating} / 5</p>
                    )}

                    {conversation.feedback && (
                      <p>Overall Feedback: {conversation.feedback}</p>
                    )}

                    <h4>Individual Response Feedback</h4>

                    {Object.entries(conversation.responseRatings || {}).map(
                      ([index, stars]) => (
                        <p key={index}>
                          Response {Number(index) + 1}: {stars} / 5 stars
                        </p>
                      )
                    )}

                    {Object.entries(conversation.responseComments || {}).map(
                      ([index, comment]) => (
                        <p key={index}>
                          Response {Number(index) + 1} comment: {comment}
                        </p>
                      )
                    )}
              </p>
            ))}
          </div>
        ))
      )}
    </div>
  );
}

export default History;