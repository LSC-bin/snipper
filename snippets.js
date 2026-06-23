const starterSnippets = [
  {
    id: "PST001",
    title: "Python으로 네이버 뉴스 크롤러 만들기 (초보자용)",
    description: "BeautifulSoup과 requests 라이브러리를 사용하여 네이버 뉴스 헤드라인과 링크를 10줄의 코드로 긁어오는 초간단 크롤러 스크립트입니다.",
    category: "코드 공유",
    language: "Python",
    tags: ["python", "크롤링", "bs4"],
    creator: "py_crawler",
    timestamp: "30분 전",
    upvotes: 85,
    voted: null,
    comments: [
      { author: "go_developer", text: "파이썬은 역시 크롤링이 압도적으로 간단하네요. 코드 깔끔합니다!", timestamp: "20분 전" }
    ],
    code: `import requests
from bs4 import BeautifulSoup

url = "https://news.naver.com"
response = requests.get(url)
soup = BeautifulSoup(response.text, "html.url")

for link in soup.select(".hdline_article_tit a"):
    title = link.text.strip()
    href = url + link["href"]
    print(f"헤드라인: {title} | 링크: {href}")`
  },
  {
    id: "BTN001",
    title: "로얄 블루 액션 버튼 (마우스 호버 애니메이션)",
    description: "부드러운 크기 변화 애니메이션, 고대비 외곽선, 그리고 Vercel 시그니처 컬러를 사용한 인터랙티브 웹 버튼 컴포넌트입니다. 실시간 프리뷰를 확인해보세요.",
    category: "코드 공유",
    language: "HTML/CSS/JS",
    tags: ["web", "button", "css"],
    creator: "sys_admin",
    timestamp: "3시간 전",
    upvotes: 142,
    voted: null,
    comments: [
      { author: "react_dev", text: "상업용 랜딩 페이지 만들 때 버튼 스타일로 바로 가져다 썼습니다. 감사해요!", timestamp: "1시간 전" }
    ],
    html: `<button class="btn-royal">
  시작하기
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
    title: "[꿀팁] 인덱스를 활용한 SQL 쿼리 성능 20배 최적화하기",
    description: "대규모 사용자 테이블에서 WHERE 조건절에 걸리는 검색 속도가 느릴 때, 복합 인덱스(Composite Index)를 활용하여 Full Table Scan을 피하는 방법과 실행 계획 분석 팁입니다.",
    category: "팁 & 강좌",
    language: "SQL",
    tags: ["database", "sql", "tuning"],
    creator: "db_master",
    timestamp: "5시간 전",
    upvotes: 98,
    voted: null,
    comments: [
      { author: "junior_dev", text: "실행 계획 EXPLAIN 확인하는 버릇 들여야겠네요. 좋은 팁 감사합니다!", timestamp: "4시간 전" }
    ],
    code: `-- 인덱스 생성 전 쿼리 (속도 느림)
SELECT * FROM users WHERE status = 'active' AND last_login_date > '2026-01-01';

-- 최적화를 위한 복합 인덱스 생성
CREATE INDEX idx_users_status_login ON users(status, last_login_date);

-- 실행 계획을 통한 인덱스 사용 유무 검증
EXPLAIN SELECT * FROM users WHERE status = 'active' AND last_login_date > '2026-01-01';`
  },
  {
    id: "PST003",
    title: "Rust에서 스레드간 안전하게 데이터를 공유하는 Arc와 Mutex 사용법",
    description: "러스트에서 다중 스레드 프로그래밍 시 데이터 소유권과 레이스 컨디션을 방지하기 위해 스마트 포인터 Arc와 상호 배제 잠금 Mutex를 결합하는 기본 패턴입니다. 아래 소유권 공유 예시를 참고해 주세요.",
    category: "질문 & 답변",
    language: "Rust",
    tags: ["rust", "concurrency", "thread"],
    creator: "rustacean",
    timestamp: "12시간 전",
    upvotes: 64,
    voted: null,
    comments: [
      { author: "c_expert", text: "C++에 비하면 러스트가 컴파일 시점에 멀티스레드 레이스 컨디션을 다 잡아주니 정말 편한 것 같습니다.", timestamp: "8시간 전" }
    ],
    code: `use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    // 여러 스레드가 소유권을 공유할 수 있도록 Arc로 감싸고,
    // 스레드 안전하게 가변하기 위해 Mutex를 결합합니다.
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

    println!("최종 카운트 결과: {}", *counter.lock().unwrap());
}`
  },
  {
    id: "PST004",
    title: "토론: 2026년 현재 가장 생산성이 높은 백엔드 웹 프레임워크는?",
    description: "현재 진행하고 있는 사이드 프로젝트나 실무에서 Spring Boot, NestJS, FastAPI, Go Gin 중 어떤 기술 스택을 선택하셨을 때 개발 생산성이 가장 높으셨나요? 각자의 경험과 벤치마크 의견을 나눠주세요!",
    category: "자유 토론",
    language: "텍스트",
    tags: ["backend", "framework", "debate"],
    creator: "stack_overflow",
    timestamp: "1일 전",
    upvotes: 112,
    voted: null,
    comments: [
      { author: "spring_lover", text: "대규모 프로젝트라면 결국 익숙하고 풍부한 스프링 부트(Spring Boot)로 돌아가게 되더군요.", timestamp: "20시간 전" },
      { author: "fast_coder", text: "빠르게 MVP를 뽑아내서 시장성 검증을 해야 하는 스타트업 초기에는 FastAPI나 Node 계열이 압도적이라 생각합니다.", timestamp: "18시간 전" }
    ],
    code: ""
  }
];

if (typeof window !== 'undefined') {
  window.starterSnippets = starterSnippets;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = starterSnippets;
}
