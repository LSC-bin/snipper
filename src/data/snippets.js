export const starterSnippets = [
  {
    id: "PST001",
    title: "How to Build a Naver News Crawler in Python (For Beginners)",
    description: "An ultra-simple crawler script that scrapes Naver News headlines and links in just 10 lines of code using BeautifulSoup and requests libraries.",
    category: "Code Share",
    language: "Python",
    tags: ["python", "crawling", "bs4"],
    creator: "py_crawler",
    timestamp: "30m ago",
    upvotes: 85,
    voted: null,
    comments: [
      { author: "go_developer", text: "Python is indeed amazingly simple for crawling. Clean code!", timestamp: "20m ago" }
    ],
    code: `import requests
from bs4 import BeautifulSoup

url = "https://news.naver.com"
response = requests.get(url)
soup = BeautifulSoup(response.text, "html.parser")

for link in soup.select(".hdline_article_tit a"):
    title = link.text.strip()
    href = url + link["href"]
    print(f"Headline: {title} | Link: {href}")`
  },
  {
    id: "BTN001",
    title: "Royal Blue Action Button (Hover Animation)",
    description: "An interactive web button component with smooth scale transition, high contrast outline, and Vercel's signature color. Check out the live preview.",
    category: "Code Share",
    language: "HTML/CSS/JS",
    tags: ["web", "button", "css"],
    creator: "sys_admin",
    timestamp: "3h ago",
    upvotes: 142,
    voted: null,
    comments: [
      { author: "react_dev", text: "I instantly copied this button style for my commercial landing page. Thank you!", timestamp: "1h ago" }
    ],
    html: `<button class="btn-royal">
  Get Started
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
</button>`,
    css: `.btn-royal {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: var(--accent-primary, #0070f3);
  color: #ffffff;
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  padding: 10px 20px;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.1s ease, box-shadow 0.2s ease;
}

.btn-royal:hover {
  background-color: var(--accent-hover, #0025f5);
  transform: translateY(-1px);
}

.btn-royal:active {
  transform: translateY(1px);
}

.btn-royal:focus-visible {
  outline: 2px solid var(--accent-primary, #0070f3);
  outline-offset: 2px;
}

.btn-royal svg {
  transition: transform 0.2s ease;
}

.btn-royal:hover svg {
  transform: translateX(2px);
}`,
    js: ""
  },
  {
    id: "PST002",
    title: "[Tips] 20x SQL Query Performance Tuning using Indexes",
    description: "How to avoid Full Table Scan using Composite Indexes and tips for analyzing EXPLAIN execution plans when searching massive user tables.",
    category: "Tips & Tutorials",
    language: "SQL",
    tags: ["database", "sql", "tuning"],
    creator: "db_master",
    timestamp: "5h ago",
    upvotes: 98,
    voted: null,
    comments: [
      { author: "junior_dev", text: "I really need to get in the habit of checking EXPLAIN plans. Thanks for the great tip!", timestamp: "4h ago" }
    ],
    code: `-- Query before index creation (slow)
SELECT * FROM users WHERE status = 'active' AND last_login_date > '2026-01-01';

-- Create composite index for optimization
CREATE INDEX idx_users_status_login ON users(status, last_login_date);

-- Verify index usage via execution plan
EXPLAIN SELECT * FROM users WHERE status = 'active' AND last_login_date > '2026-01-01';`
  },
  {
    id: "PST003",
    title: "How to Share Thread-Safe Data in Rust using Arc and Mutex",
    description: "Basic pattern combining the Arc smart pointer and Mutex lock to avoid data ownership race conditions in Rust multi-threaded programming. Check the example below.",
    category: "Q&A",
    language: "Rust",
    tags: ["rust", "concurrency", "thread"],
    creator: "rustacean",
    timestamp: "12h ago",
    upvotes: 64,
    voted: null,
    comments: [
      { author: "c_expert", text: "Compared to C++, Rust is so convenient because it catches all multi-threaded race conditions at compile time.", timestamp: "8h ago" }
    ],
    code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    // Wrap in Arc so multiple threads can share ownership,
    // and combine with Mutex for thread-safe mutation.
    let counter = Arc::new(Mutex::new(0));
    let mut handles = vec![];

    for _ in 0..10 {
        let counter = Arc::clone(&counter);
        let handle = thread::spawn(move || {
            let mut data = counter.lock().unwrap();
            *data += 1;
        });
        handles.push(handle);
    }

    for handle in handles {
        handle.join().unwrap();
    }

    println!("Final count result: {}", *counter.lock().unwrap());
}`
  },
  {
    id: "PST004",
    title: "Debate: What is the most productive backend web framework in 2026?",
    description: "Which tech stack (Spring Boot, NestJS, FastAPI, Go Gin) yielded the highest development productivity in your side projects or production? Share your experiences!",
    category: "Discussions",
    language: "Text",
    tags: ["backend", "framework", "debate"],
    creator: "stack_overflow",
    timestamp: "1d ago",
    upvotes: 112,
    voted: null,
    comments: [
      { author: "spring_lover", text: "For large projects, I always end up returning to Spring Boot for its familiarity and rich ecosystem.", timestamp: "20h ago" },
      { author: "fast_coder", text: "For early startups trying to validate MVPs quickly, I think FastAPI or Node ecosystem is absolutely dominant.", timestamp: "18h ago" }
    ],
    code: ""
  }
];
