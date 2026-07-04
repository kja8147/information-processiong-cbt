import React, { useState, useEffect, useRef } from "react";

/* ───────────────────────── 분야 · 세부 개념 풀 ───────────────────────── */
const FIELD_TOPICS = {
  "소프트웨어 개발": ["요구사항 분석", "형상관리 도구", "모듈 결합도", "모듈 응집도", "인터페이스 구현", "빌드 자동화 도구", "소프트웨어 아키텍처 패턴", "애자일 개발 방법론", "코드 리팩토링", "미들웨어"],
  "데이터베이스": ["정규화 단계", "이상 현상", "트랜잭션 ACID", "키의 종류", "관계대수", "인덱스", "회복 기법", "병행 제어", "뷰(View)", "무결성 제약조건"],
  "운영체제": ["프로세스 스케줄링", "교착상태 4조건", "페이지 교체 알고리즘", "가상 메모리", "세마포어와 뮤텍스", "스레드", "유닉스 명령어", "메모리 단편화", "파일 시스템", "인터럽트"],
  "네트워크": ["OSI 7계층", "TCP와 UDP", "IP 주소와 서브넷", "라우팅 프로토콜", "HTTP 상태 코드", "DNS", "프로토콜 헤더", "스위칭 기법", "IPv6", "네트워크 장비"],
  "보안": ["대칭키/공개키 암호화", "해시 함수", "SQL 인젝션", "XSS 공격", "DDoS 공격", "접근 통제 모델", "보안 3요소", "전자서명", "VPN", "침입탐지시스템"],
  "UML": ["유스케이스 다이어그램", "클래스 다이어그램 관계", "시퀀스 다이어그램", "UML 구성요소", "액티비티 다이어그램", "패키지 다이어그램", "스테레오타입", "다중성 표기"],
  "디자인패턴": ["싱글턴 패턴", "팩토리 메서드 패턴", "옵저버 패턴", "전략 패턴", "어댑터 패턴", "데코레이터 패턴", "MVC 패턴", "생성/구조/행위 패턴 분류"],
  "테스트": ["블랙박스 테스트 기법", "화이트박스 테스트 기법", "테스트 커버리지", "단위/통합/시스템 테스트", "테스트 오라클", "동등 분할과 경계값 분석", "V모델", "결함 관리"],
  "신기술": ["클라우드 서비스 모델", "블록체인", "빅데이터 기술", "IoT", "인공지능 용어", "DevOps", "컨테이너와 도커", "마이크로서비스"],
  "프로그래밍 언어": ["자바 상속과 오버라이딩", "자바 배열과 반복문", "C 포인터", "C 배열과 문자열", "파이썬 리스트와 슬라이싱", "파이썬 딕셔너리", "연산자 우선순위", "재귀 함수", "형변환", "조건문 결과 추적"],
  "SQL": ["SELECT와 WHERE 조건", "GROUP BY와 집계함수", "JOIN 종류", "서브쿼리", "DDL 문법", "DML 문법", "DCL과 권한", "ORDER BY와 LIMIT", "제약조건 정의"],
};
const ALL_FIELDS = Object.keys(FIELD_TOPICS);
const Q_TYPES = ["단답형", "빈칸 채우기", "코드 실행 결과", "선택형(보기에서 고르기)", "SQL 작성", "서술형 단답"];

/* ───────────────────────── 유틸 ───────────────────────── */
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const fmtDate = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ─────────── AI 연결 실패 시 사용하는 내장 문제은행 ─────────── */
const OFFLINE_BANK = [
  // ── 데이터베이스 ──
  { type: "단답형", field: "데이터베이스", concept: "정규화 단계", question: "릴레이션에서 부분 함수 종속을 제거하면 만족하게 되는 정규형을 쓰시오.", code: null, answer: "제2정규형", alt: ["2NF", "제 2 정규형", "2정규형"], expl: "제2정규형은 제1정규형에서 부분 함수 종속을 제거해 완전 함수 종속만 남긴 상태입니다." },
  { type: "단답형", field: "데이터베이스", concept: "정규화 단계", question: "이행 함수 종속(A→B, B→C일 때 A→C)을 제거하면 만족하게 되는 정규형을 쓰시오.", code: null, answer: "제3정규형", alt: ["3NF", "제 3 정규형", "3정규형"], expl: "제3정규형은 제2정규형에서 이행 함수 종속을 제거한 상태입니다." },
  { type: "단답형", field: "데이터베이스", concept: "트랜잭션 ACID", question: "트랜잭션의 연산이 모두 수행되거나 전혀 수행되지 않아야 함을 뜻하는 성질을 쓰시오.", code: null, answer: "원자성", alt: ["Atomicity", "원자성(Atomicity)"], expl: "원자성(Atomicity)은 트랜잭션의 All or Nothing 성질입니다." },
  { type: "단답형", field: "데이터베이스", concept: "이상 현상", question: "정규화되지 않은 릴레이션에서 데이터 삽입·삭제·갱신 시 발생하는 예기치 못한 곤란한 현상을 통칭하는 용어를 쓰시오.", code: null, answer: "이상 현상", alt: ["Anomaly", "이상현상", "어노멀리", "이상"], expl: "이상(Anomaly)에는 삽입 이상, 삭제 이상, 갱신 이상이 있으며 정규화로 해결합니다." },
  { type: "빈칸 채우기", field: "데이터베이스", concept: "키의 종류", question: "후보키가 만족해야 하는 두 가지 성질은 유일성과 (____)이다.", code: null, answer: "최소성", alt: ["minimality", "최소성(minimality)"], expl: "후보키는 각 튜플을 유일하게 식별(유일성)하면서 꼭 필요한 속성만 포함(최소성)해야 합니다." },
  { type: "단답형", field: "데이터베이스", concept: "키의 종류", question: "다른 릴레이션의 기본키를 참조하는 속성을 무엇이라 하는지 쓰시오.", code: null, answer: "외래키", alt: ["Foreign Key", "외래 키", "FK"], expl: "외래키는 릴레이션 간 관계를 표현하며 참조 무결성의 대상이 됩니다." },
  { type: "단답형", field: "데이터베이스", concept: "회복 기법", question: "트랜잭션 장애 발생 시 로그를 이용해 변경된 내용을 이전 상태로 되돌리는 연산을 쓰시오.", code: null, answer: "UNDO", alt: ["undo", "언두"], expl: "UNDO는 변경을 취소해 되돌리고, REDO는 완료된 변경을 다시 반영합니다." },
  { type: "단답형", field: "데이터베이스", concept: "병행 제어", question: "트랜잭션이 데이터에 접근하기 전에 잠금을 설정해 다른 트랜잭션의 접근을 제한하는 병행 제어 기법을 쓰시오.", code: null, answer: "로킹", alt: ["Locking", "락킹", "잠금", "잠금 기법"], expl: "로킹은 공유 잠금(S-lock)과 배타 잠금(X-lock)으로 병행 수행의 일관성을 보장합니다." },
  { type: "단답형", field: "데이터베이스", concept: "뷰(View)", question: "하나 이상의 기본 테이블에서 유도되어 만들어지는, 물리적으로 저장되지 않는 가상 테이블을 쓰시오.", code: null, answer: "뷰", alt: ["View", "가상 테이블"], expl: "뷰는 보안과 편의성을 높이지만 인덱스를 가질 수 없고 정의 변경이 불가합니다." },
  { type: "단답형", field: "데이터베이스", concept: "무결성 제약조건", question: "기본키는 NULL 값을 가질 수 없고 중복될 수 없다는 무결성 제약조건의 이름을 쓰시오.", code: null, answer: "개체 무결성", alt: ["Entity Integrity", "개체무결성"], expl: "개체 무결성은 기본키, 참조 무결성은 외래키에 대한 제약입니다." },
  { type: "단답형", field: "데이터베이스", concept: "DDL 문법", question: "테이블의 구조(열 추가·삭제 등)를 변경할 때 사용하는 DDL 명령어를 쓰시오.", code: null, answer: "ALTER", alt: ["ALTER TABLE", "alter"], expl: "ALTER는 이미 만들어진 객체의 구조를 변경하는 DDL 명령어입니다." },
  // ── SQL ──
  { type: "빈칸 채우기", field: "SQL", concept: "GROUP BY와 집계함수", question: "부서별 사원 수를 구하는 SQL의 빈칸에 들어갈 키워드를 쓰시오.\nSELECT DEPT, COUNT(*) FROM EMP (____) DEPT;", code: null, answer: "GROUP BY", alt: ["group by"], expl: "집계함수와 함께 특정 열 기준으로 묶을 때 GROUP BY를 사용합니다." },
  { type: "단답형", field: "SQL", concept: "GROUP BY와 집계함수", question: "GROUP BY로 그룹화된 결과에 조건을 지정할 때 사용하는 절을 쓰시오.", code: null, answer: "HAVING", alt: ["having", "HAVING 절"], expl: "WHERE는 행 조건, HAVING은 그룹화된 결과에 대한 조건입니다." },
  { type: "빈칸 채우기", field: "SQL", concept: "ORDER BY와 LIMIT", question: "점수를 내림차순으로 정렬하려 한다. 빈칸에 들어갈 키워드를 쓰시오.\nSELECT * FROM STUDENT ORDER BY SCORE (____);", code: null, answer: "DESC", alt: ["desc"], expl: "내림차순은 DESC, 오름차순은 ASC(기본값)입니다." },
  { type: "단답형", field: "SQL", concept: "SELECT와 WHERE 조건", question: "SELECT 결과에서 중복된 행을 제거할 때 사용하는 키워드를 쓰시오.", code: null, answer: "DISTINCT", alt: ["distinct"], expl: "SELECT DISTINCT 열명 형태로 사용해 중복 행을 제거합니다." },
  { type: "단답형", field: "SQL", concept: "JOIN 종류", question: "두 테이블에서 조인 조건을 만족하는 행만 결과로 반환하는 조인 방식을 쓰시오.", code: null, answer: "내부 조인", alt: ["INNER JOIN", "이너 조인", "내부조인"], expl: "내부 조인(INNER JOIN)은 양쪽 모두 일치하는 행만 반환합니다." },
  { type: "단답형", field: "SQL", concept: "JOIN 종류", question: "왼쪽 테이블의 모든 행을 유지하고, 오른쪽 테이블은 일치하는 행만 결합하며 없으면 NULL로 채우는 조인을 쓰시오.", code: null, answer: "LEFT OUTER JOIN", alt: ["LEFT JOIN", "왼쪽 외부 조인", "레프트 조인", "레프트 아우터 조인"], expl: "LEFT OUTER JOIN은 왼쪽 기준으로 모든 행을 보존하는 외부 조인입니다." },
  { type: "단답형", field: "SQL", concept: "DML 문법", question: "테이블에서 조건에 맞는 행을 삭제하는 DML 명령어를 쓰시오.", code: null, answer: "DELETE", alt: ["delete", "DELETE FROM"], expl: "DELETE는 DML로 행을 삭제하며, 테이블 자체를 제거하는 DROP(DDL)과 다릅니다." },
  { type: "단답형", field: "SQL", concept: "DCL과 권한", question: "사용자에게 데이터베이스 객체에 대한 권한을 부여하는 DCL 명령어를 쓰시오.", code: null, answer: "GRANT", alt: ["grant"], expl: "GRANT는 권한 부여, REVOKE는 권한 회수를 담당하는 DCL입니다." },
  { type: "빈칸 채우기", field: "SQL", concept: "SELECT와 WHERE 조건", question: "이름이 '김'으로 시작하는 사원을 검색하려 한다. 빈칸에 들어갈 연산자를 쓰시오.\nSELECT * FROM EMP WHERE NAME (____) '김%';", code: null, answer: "LIKE", alt: ["like"], expl: "LIKE와 와일드카드 %(임의 문자열), _(임의 한 글자)로 패턴 검색을 합니다." },
  { type: "단답형", field: "SQL", concept: "서브쿼리", question: "WHERE 절에서 값이 주어진 목록(또는 서브쿼리 결과) 중 하나와 일치하는지 검사하는 연산자를 쓰시오.", code: null, answer: "IN", alt: ["in", "IN 연산자"], expl: "IN은 여러 값 중 하나와 일치하면 참이 되는 연산자입니다." },
  // ── 네트워크 ──
  { type: "단답형", field: "네트워크", concept: "OSI 7계층", question: "OSI 7계층 중 종단 간(end-to-end) 신뢰성 있는 데이터 전송을 담당하는 계층을 쓰시오.", code: null, answer: "전송 계층", alt: ["Transport Layer", "전송계층", "4계층", "트랜스포트 계층"], expl: "4계층인 전송 계층은 TCP/UDP로 종단 간 전송을 담당합니다." },
  { type: "단답형", field: "네트워크", concept: "프로토콜 헤더", question: "IP 주소를 물리적 MAC 주소로 변환해 주는 프로토콜을 쓰시오.", code: null, answer: "ARP", alt: ["arp", "Address Resolution Protocol"], expl: "ARP는 논리 주소(IP)를 물리 주소(MAC)로 변환합니다. 반대는 RARP입니다." },
  { type: "단답형", field: "네트워크", concept: "TCP와 UDP", question: "비연결형으로 동작하며 신뢰성보다 빠른 전송 속도를 중시하는 전송 계층 프로토콜을 쓰시오.", code: null, answer: "UDP", alt: ["udp", "User Datagram Protocol"], expl: "UDP는 확인 응답 없이 전송해 빠르지만 신뢰성은 보장하지 않습니다." },
  { type: "단답형", field: "네트워크", concept: "TCP와 UDP", question: "TCP 연결 설정 시 SYN → SYN+ACK → ACK 순서로 세그먼트를 주고받는 과정을 무엇이라 하는지 쓰시오.", code: null, answer: "3-way handshake", alt: ["3웨이 핸드셰이크", "3방향 핸드셰이크", "쓰리웨이 핸드셰이크", "3 way handshake"], expl: "TCP는 3-way handshake로 연결을 설정하고, 종료는 4-way handshake를 사용합니다." },
  { type: "단답형", field: "네트워크", concept: "HTTP 상태 코드", question: "HTTP 상태 코드 중 요청한 리소스를 서버에서 찾을 수 없음을 나타내는 코드를 쓰시오.", code: null, answer: "404", alt: ["404 Not Found", "404에러"], expl: "4xx는 클라이언트 오류이며, 404는 Not Found를 의미합니다." },
  { type: "단답형", field: "네트워크", concept: "DNS", question: "www.example.com 같은 도메인 이름을 IP 주소로 변환해 주는 시스템을 쓰시오.", code: null, answer: "DNS", alt: ["dns", "Domain Name System", "도메인 네임 시스템"], expl: "DNS는 계층적 분산 데이터베이스로 이름과 IP를 매핑합니다." },
  { type: "단답형", field: "네트워크", concept: "IP 주소와 서브넷", question: "IP 주소에서 네트워크 부분과 호스트 부분을 구분하기 위해 사용하는 값을 쓰시오.", code: null, answer: "서브넷 마스크", alt: ["Subnet Mask", "서브넷마스크"], expl: "서브넷 마스크와 IP를 AND 연산하면 네트워크 주소를 얻습니다." },
  { type: "단답형", field: "네트워크", concept: "라우팅 프로토콜", question: "홉(hop) 수를 거리 기준으로 사용하며 최대 15홉까지 지원하는 거리 벡터 라우팅 프로토콜을 쓰시오.", code: null, answer: "RIP", alt: ["rip", "Routing Information Protocol"], expl: "RIP는 소규모 네트워크용이며, 16홉 이상은 도달 불가로 간주합니다." },
  { type: "단답형", field: "네트워크", concept: "라우팅 프로토콜", question: "링크 상태(Link State) 정보를 기반으로 최단 경로를 계산하며 대규모 네트워크에 적합한 라우팅 프로토콜을 쓰시오.", code: null, answer: "OSPF", alt: ["ospf", "Open Shortest Path First"], expl: "OSPF는 다익스트라 알고리즘으로 최단 경로를 계산하는 링크 상태 프로토콜입니다." },
  { type: "단답형", field: "네트워크", concept: "IPv6", question: "IPv6 주소의 전체 비트 수를 쓰시오.", code: null, answer: "128비트", alt: ["128", "128bit", "128 비트"], expl: "IPv4는 32비트, IPv6는 128비트 주소 체계를 사용합니다." },
  // ── 운영체제 ──
  { type: "단답형", field: "운영체제", concept: "교착상태 4조건", question: "교착상태 발생 조건 중, 다른 프로세스가 점유한 자원을 강제로 빼앗을 수 없음을 뜻하는 조건을 쓰시오.", code: null, answer: "비선점", alt: ["Non-preemption", "비선점 조건"], expl: "교착상태 4조건은 상호배제, 점유와 대기, 비선점, 환형 대기입니다." },
  { type: "단답형", field: "운영체제", concept: "프로세스 스케줄링", question: "라운드 로빈 스케줄링에서 각 프로세스에 공평하게 부여하는 고정된 CPU 사용 시간을 무엇이라 하는지 쓰시오.", code: null, answer: "타임 슬라이스", alt: ["Time Quantum", "타임 퀀텀", "시간 할당량"], expl: "라운드 로빈은 타임 슬라이스(시간 할당량) 단위로 CPU를 번갈아 배정합니다." },
  { type: "단답형", field: "운영체제", concept: "프로세스 스케줄링", question: "실행 시간이 가장 짧은 프로세스에 CPU를 먼저 할당하는 비선점 스케줄링 기법을 쓰시오.", code: null, answer: "SJF", alt: ["sjf", "Shortest Job First", "최단 작업 우선"], expl: "SJF는 평균 대기 시간이 가장 짧지만, 긴 작업이 계속 밀리는 기아 현상이 생길 수 있습니다." },
  { type: "단답형", field: "운영체제", concept: "페이지 교체 알고리즘", question: "가장 오랫동안 사용되지 않은 페이지를 교체 대상으로 선택하는 페이지 교체 알고리즘을 쓰시오.", code: null, answer: "LRU", alt: ["lru", "Least Recently Used"], expl: "LRU는 최근 사용 이력을 기준으로 하며, FIFO보다 지역성을 잘 반영합니다." },
  { type: "단답형", field: "운영체제", concept: "가상 메모리", question: "페이지 부재가 지나치게 자주 발생해 실제 작업보다 페이지 교체에 더 많은 시간을 쓰는 현상을 쓰시오.", code: null, answer: "스래싱", alt: ["Thrashing", "쓰래싱", "트래싱"], expl: "스래싱은 다중 프로그래밍 정도가 과도할 때 발생하며, 워킹 셋 기법 등으로 방지합니다." },
  { type: "단답형", field: "운영체제", concept: "세마포어와 뮤텍스", question: "P(wait), V(signal) 연산으로 임계 구역에 대한 접근을 제어하는 동기화 기법을 쓰시오.", code: null, answer: "세마포어", alt: ["Semaphore", "세마포"], expl: "세마포어는 정수 변수와 P/V 연산으로 상호 배제와 동기화를 구현합니다." },
  { type: "단답형", field: "운영체제", concept: "유닉스 명령어", question: "유닉스/리눅스에서 파일의 접근 권한(읽기·쓰기·실행)을 변경하는 명령어를 쓰시오.", code: null, answer: "chmod", alt: ["CHMOD"], expl: "chmod는 권한 변경, chown은 소유자 변경 명령어입니다." },
  { type: "단답형", field: "운영체제", concept: "메모리 단편화", question: "고정 분할 기법에서 프로세스가 할당받은 공간을 모두 사용하지 못해 분할 내부에 남는 낭비 공간을 쓰시오.", code: null, answer: "내부 단편화", alt: ["Internal Fragmentation", "내부단편화"], expl: "내부 단편화는 고정 분할, 외부 단편화는 가변 분할에서 주로 발생합니다." },
  { type: "단답형", field: "운영체제", concept: "인터럽트", question: "프로세스·메모리·입출력 관리 등 운영체제의 핵심 기능을 수행하는 부분을 쓰시오.", code: null, answer: "커널", alt: ["Kernel"], expl: "커널은 OS의 핵심으로 항상 메모리에 상주하며 자원을 관리합니다." },
  // ── 보안 ──
  { type: "단답형", field: "보안", concept: "보안 3요소", question: "송신자가 메시지를 보낸 사실을 나중에 부인하지 못하도록 보장하는 보안 요소를 쓰시오.", code: null, answer: "부인 방지", alt: ["Non-repudiation", "부인방지"], expl: "부인 방지는 전자서명 등으로 송·수신 사실을 증명하는 기능입니다." },
  { type: "단답형", field: "보안", concept: "보안 3요소", question: "인가된 사용자만 정보에 접근할 수 있도록 보장하는 정보보안 3요소 중 하나를 쓰시오.", code: null, answer: "기밀성", alt: ["Confidentiality", "기밀성(Confidentiality)"], expl: "정보보안 3요소는 기밀성, 무결성, 가용성(CIA)입니다." },
  { type: "단답형", field: "보안", concept: "XSS 공격", question: "게시판 등 웹 입력란에 악성 스크립트를 삽입해 다른 사용자의 브라우저에서 실행시키는 공격 기법을 쓰시오.", code: null, answer: "XSS", alt: ["크로스 사이트 스크립팅", "Cross Site Scripting", "크로스사이트 스크립팅"], expl: "XSS는 스크립트 삽입으로 쿠키 탈취 등을 노리는 공격이며, 입력값 검증으로 방어합니다." },
  { type: "단답형", field: "보안", concept: "SQL 인젝션", question: "로그인 폼 등의 입력값에 SQL 구문을 삽입해 데이터베이스를 비정상적으로 조작하는 공격 기법을 쓰시오.", code: null, answer: "SQL 인젝션", alt: ["SQL Injection", "SQL삽입", "SQL 삽입 공격", "SQL인젝션"], expl: "SQL 인젝션은 파라미터 바인딩(Prepared Statement)과 입력 검증으로 방어합니다." },
  { type: "단답형", field: "보안", concept: "대칭키/공개키 암호화", question: "암호화와 복호화에 동일한 키를 사용하는 암호화 방식을 쓰시오.", code: null, answer: "대칭키 암호화", alt: ["대칭키", "비밀키 암호화", "대칭 키 암호화", "비밀키 방식"], expl: "대칭키는 빠르지만 키 분배가 어렵고, 공개키는 느리지만 키 분배가 쉽습니다." },
  { type: "단답형", field: "보안", concept: "대칭키/공개키 암호화", question: "큰 수의 소인수분해가 어렵다는 점을 이용한 대표적인 공개키 암호 알고리즘을 쓰시오.", code: null, answer: "RSA", alt: ["rsa"], expl: "RSA는 공개키로 암호화하고 개인키로 복호화하는 비대칭 알고리즘입니다." },
  { type: "단답형", field: "보안", concept: "대칭키/공개키 암호화", question: "DES를 대체하기 위해 제정된 미국 표준 대칭키 블록 암호 알고리즘을 쓰시오.", code: null, answer: "AES", alt: ["aes", "Advanced Encryption Standard"], expl: "AES는 128/192/256비트 키를 지원하는 현재 표준 대칭키 알고리즘입니다." },
  { type: "단답형", field: "보안", concept: "해시 함수", question: "임의 길이의 입력을 고정 길이의 출력으로 변환하며, 출력에서 입력을 역산하기 어려운 일방향 함수를 쓰시오.", code: null, answer: "해시 함수", alt: ["Hash Function", "해시함수", "해쉬 함수"], expl: "해시 함수는 무결성 검증과 비밀번호 저장 등에 사용됩니다 (예: SHA-256)." },
  { type: "단답형", field: "보안", concept: "DDoS 공격", question: "다수의 좀비 PC를 이용해 대량의 트래픽을 한 곳에 보내 서비스를 마비시키는 공격을 쓰시오.", code: null, answer: "DDoS", alt: ["디도스", "분산 서비스 거부 공격", "ddos", "DDoS 공격"], expl: "DDoS는 분산 서비스 거부 공격으로, 봇넷을 이용해 가용성을 침해합니다." },
  { type: "단답형", field: "보안", concept: "침입탐지시스템", question: "네트워크나 시스템에 대한 비정상적인 침입을 실시간으로 탐지해 관리자에게 알리는 시스템을 쓰시오.", code: null, answer: "침입탐지시스템", alt: ["IDS", "침입 탐지 시스템", "Intrusion Detection System"], expl: "IDS는 탐지·경보, IPS는 탐지 후 차단까지 수행합니다." },
  { type: "단답형", field: "보안", concept: "VPN", question: "공중망(인터넷)을 마치 전용선처럼 안전하게 사용할 수 있게 하는 가상 사설망을 쓰시오.", code: null, answer: "VPN", alt: ["vpn", "가상 사설망", "Virtual Private Network"], expl: "VPN은 터널링과 암호화로 공중망 위에 사설망 효과를 제공합니다." },
  // ── 디자인패턴 ──
  { type: "단답형", field: "디자인패턴", concept: "싱글턴 패턴", question: "클래스의 인스턴스를 오직 하나만 생성하고 전역 접근점을 제공하는 디자인 패턴을 쓰시오.", code: null, answer: "싱글턴 패턴", alt: ["Singleton", "싱글톤", "싱글톤 패턴", "싱글턴"], expl: "싱글턴은 생성 패턴으로, 인스턴스를 하나로 제한합니다." },
  { type: "단답형", field: "디자인패턴", concept: "옵저버 패턴", question: "객체 상태가 변하면 이를 구독하는 객체들에게 자동으로 알림을 보내는 행위 패턴을 쓰시오.", code: null, answer: "옵저버 패턴", alt: ["Observer", "옵저버", "감시자 패턴"], expl: "옵저버 패턴은 1:N 의존 관계에서 상태 변화를 자동 통지합니다." },
  { type: "단답형", field: "디자인패턴", concept: "팩토리 메서드 패턴", question: "객체 생성을 직접 하지 않고 서브클래스에서 어떤 클래스의 인스턴스를 만들지 결정하도록 위임하는 생성 패턴을 쓰시오.", code: null, answer: "팩토리 메서드 패턴", alt: ["Factory Method", "팩토리 메소드", "팩토리 메서드", "팩토리메서드 패턴"], expl: "팩토리 메서드는 생성 코드를 캡슐화해 결합도를 낮추는 생성 패턴입니다." },
  { type: "단답형", field: "디자인패턴", concept: "어댑터 패턴", question: "서로 호환되지 않는 인터페이스를 변환해 기존 클래스를 함께 동작할 수 있게 하는 구조 패턴을 쓰시오.", code: null, answer: "어댑터 패턴", alt: ["Adapter", "어댑터", "아답터 패턴"], expl: "어댑터는 인터페이스 불일치 문제를 해결하는 구조 패턴입니다." },
  { type: "단답형", field: "디자인패턴", concept: "전략 패턴", question: "알고리즘군을 각각 캡슐화해 런타임에 서로 교체해 사용할 수 있게 하는 행위 패턴을 쓰시오.", code: null, answer: "전략 패턴", alt: ["Strategy", "스트래티지", "스트래티지 패턴", "전략"], expl: "전략 패턴은 조건문 대신 알고리즘을 객체로 분리해 유연성을 높입니다." },
  { type: "단답형", field: "디자인패턴", concept: "데코레이터 패턴", question: "상속 없이 객체에 동적으로 새로운 기능(책임)을 덧붙이는 구조 패턴을 쓰시오.", code: null, answer: "데코레이터 패턴", alt: ["Decorator", "데코레이터", "장식자 패턴"], expl: "데코레이터는 객체를 감싸서 기능을 확장하는 구조 패턴입니다." },
  { type: "빈칸 채우기", field: "디자인패턴", concept: "생성/구조/행위 패턴 분류", question: "GoF 디자인 패턴의 세 가지 분류는 생성 패턴, 구조 패턴, (____) 패턴이다.", code: null, answer: "행위", alt: ["행동", "Behavioral", "행위 패턴"], expl: "생성 5개, 구조 7개, 행위 11개로 총 23개 패턴이 있습니다." },
  { type: "단답형", field: "디자인패턴", concept: "MVC 패턴", question: "애플리케이션을 데이터(Model), 화면(View), 제어(Controller)로 분리하는 아키텍처 패턴을 쓰시오.", code: null, answer: "MVC", alt: ["mvc", "MVC 패턴", "Model View Controller"], expl: "MVC는 관심사를 분리해 유지보수성과 재사용성을 높입니다." },
  // ── UML ──
  { type: "단답형", field: "UML", concept: "클래스 다이어그램 관계", question: "클래스 다이어그램의 전체-부분 관계 중, 부분이 전체와 생명주기를 함께하는 강한 관계를 쓰시오.", code: null, answer: "합성 관계", alt: ["Composition", "복합 관계", "합성", "컴포지션"], expl: "합성(Composition)은 전체가 소멸하면 부분도 소멸하는 강한 집합 관계입니다." },
  { type: "단답형", field: "UML", concept: "유스케이스 다이어그램", question: "시스템이 제공하는 기능과 외부 액터(Actor) 사이의 상호작용을 표현하는 UML 다이어그램을 쓰시오.", code: null, answer: "유스케이스 다이어그램", alt: ["Use Case Diagram", "유스케이스", "사용 사례 다이어그램"], expl: "유스케이스 다이어그램은 요구사항 분석 단계에서 시스템 기능을 표현합니다." },
  { type: "단답형", field: "UML", concept: "시퀀스 다이어그램", question: "객체들 사이에 주고받는 메시지를 시간의 흐름에 따라 표현하는 동적 다이어그램을 쓰시오.", code: null, answer: "시퀀스 다이어그램", alt: ["Sequence Diagram", "순차 다이어그램", "시퀀스다이어그램"], expl: "시퀀스 다이어그램은 생명선, 활성 구간, 메시지로 상호작용 순서를 나타냅니다." },
  { type: "단답형", field: "UML", concept: "클래스 다이어그램 관계", question: "클래스 다이어그램에서 상속(is-a) 관계를 나타내며, 속이 빈 삼각형 화살표로 표기하는 관계를 쓰시오.", code: null, answer: "일반화", alt: ["Generalization", "일반화 관계", "상속 관계", "제너럴라이제이션"], expl: "일반화는 자식이 부모의 특성을 물려받는 관계로, 빈 삼각형 화살표가 부모를 향합니다." },
  { type: "단답형", field: "UML", concept: "스테레오타입", question: "UML 기본 요소의 의미를 확장할 때 « » (길러멧) 기호 안에 표기하는 것을 쓰시오.", code: null, answer: "스테레오타입", alt: ["Stereotype", "스테레오 타입"], expl: "스테레오타입은 «include», «extend»처럼 요소에 새 의미를 부여합니다." },
  { type: "빈칸 채우기", field: "UML", concept: "UML 구성요소", question: "UML의 기본 구성 요소 3가지는 사물(Things), 관계(Relationships), (____)이다.", code: null, answer: "다이어그램", alt: ["Diagram", "다이어그램(Diagram)"], expl: "사물을 관계로 연결하고 이를 다이어그램으로 표현합니다." },
  // ── 테스트 ──
  { type: "단답형", field: "테스트", concept: "동등 분할과 경계값 분석", question: "입력 범위의 경계 부근에서 오류가 자주 발생한다는 점을 이용하는 블랙박스 테스트 기법을 쓰시오.", code: null, answer: "경계값 분석", alt: ["Boundary Value Analysis", "경계 값 분석", "한계값 분석"], expl: "경계값 분석은 최소·최대 경계와 그 주변 값을 테스트 케이스로 선정합니다." },
  { type: "단답형", field: "테스트", concept: "동등 분할과 경계값 분석", question: "입력 값을 유효 클래스와 무효 클래스로 나누고 각 클래스의 대표값으로 테스트하는 블랙박스 기법을 쓰시오.", code: null, answer: "동등 분할", alt: ["동치 분할", "Equivalence Partitioning", "동등분할", "동치분할", "동치 클래스 분할"], expl: "동등 분할은 같은 결과를 내는 입력들을 하나의 클래스로 묶어 테스트 수를 줄입니다." },
  { type: "단답형", field: "테스트", concept: "화이트박스 테스트 기법", question: "프로그램의 내부 구조와 논리 흐름을 들여다보며 수행하는 테스트 방식을 쓰시오.", code: null, answer: "화이트박스 테스트", alt: ["White Box Test", "화이트 박스 테스트"], expl: "화이트박스 테스트는 내부 로직 기반이며, 기초 경로·조건 검증 등이 있습니다." },
  { type: "단답형", field: "테스트", concept: "단위/통합/시스템 테스트", question: "개발한 모듈 하나를 대상으로 수행하는 가장 작은 단위의 테스트를 쓰시오.", code: null, answer: "단위 테스트", alt: ["Unit Test", "유닛 테스트", "단위테스트", "모듈 테스트"], expl: "테스트 순서는 단위 → 통합 → 시스템 → 인수 테스트입니다." },
  { type: "단답형", field: "테스트", concept: "단위/통합/시스템 테스트", question: "하향식 통합 테스트에서 아직 개발되지 않은 하위 모듈을 대신하는 임시 모듈을 쓰시오.", code: null, answer: "스텁", alt: ["Stub", "스터브", "테스트 스텁"], expl: "하향식은 스텁(Stub), 상향식은 드라이버(Driver)를 사용합니다." },
  { type: "단답형", field: "테스트", concept: "단위/통합/시스템 테스트", question: "상향식 통합 테스트에서 아직 없는 상위 모듈을 대신해 하위 모듈을 호출·제어하는 임시 모듈을 쓰시오.", code: null, answer: "드라이버", alt: ["Driver", "테스트 드라이버"], expl: "드라이버는 상향식 통합 테스트에서 상위 모듈 역할을 대신합니다." },
  { type: "단답형", field: "테스트", concept: "결함 관리", question: "프로그램 수정 이후 새로운 결함이 유입되지 않았는지 기존 기능을 다시 확인하는 테스트를 쓰시오.", code: null, answer: "회귀 테스트", alt: ["Regression Test", "리그레션 테스트", "회귀테스트"], expl: "회귀 테스트는 변경이 기존 기능에 미친 영향을 확인합니다." },
  { type: "단답형", field: "테스트", concept: "테스트 오라클", question: "테스트 수행 결과가 참인지 거짓인지 판단하기 위해 미리 정의된 참 값이나 기준을 무엇이라 하는지 쓰시오.", code: null, answer: "테스트 오라클", alt: ["Test Oracle", "오라클"], expl: "테스트 오라클에는 참, 샘플링, 휴리스틱, 일관성 검사 오라클이 있습니다." },
  // ── 신기술 ──
  { type: "단답형", field: "신기술", concept: "클라우드 서비스 모델", question: "서버, 스토리지, 네트워크 등 IT 인프라 자원을 인터넷으로 제공하는 클라우드 서비스 모델을 쓰시오.", code: null, answer: "IaaS", alt: ["iaas", "Infrastructure as a Service"], expl: "IaaS는 인프라, PaaS는 플랫폼, SaaS는 소프트웨어를 서비스로 제공합니다." },
  { type: "단답형", field: "신기술", concept: "클라우드 서비스 모델", question: "설치 없이 웹 브라우저 등으로 응용 소프트웨어 자체를 서비스 형태로 제공하는 클라우드 모델을 쓰시오.", code: null, answer: "SaaS", alt: ["saas", "Software as a Service"], expl: "SaaS의 예로 웹 오피스, 웹 메일 등이 있습니다." },
  { type: "단답형", field: "신기술", concept: "컨테이너와 도커", question: "애플리케이션과 실행 환경을 컨테이너로 패키징해 어디서든 동일하게 실행하게 하는 대표적인 컨테이너 플랫폼을 쓰시오.", code: null, answer: "도커", alt: ["Docker", "docker"], expl: "도커는 컨테이너 기반 가상화 플랫폼으로, 이미지 단위로 배포합니다." },
  { type: "단답형", field: "신기술", concept: "컨테이너와 도커", question: "다수의 컨테이너 배포, 확장, 관리를 자동화하는 대표적인 오케스트레이션 도구를 쓰시오.", code: null, answer: "쿠버네티스", alt: ["Kubernetes", "k8s", "쿠버네티스(Kubernetes)"], expl: "쿠버네티스는 컨테이너 오케스트레이션의 사실상 표준입니다." },
  { type: "단답형", field: "신기술", concept: "블록체인", question: "거래 내역을 블록 단위로 연결해 다수 참여자가 분산 저장함으로써 위·변조를 방지하는 기술을 쓰시오.", code: null, answer: "블록체인", alt: ["Blockchain", "블록 체인"], expl: "블록체인은 분산 원장 기술로 중앙 기관 없이 신뢰를 보장합니다." },
  { type: "단답형", field: "신기술", concept: "빅데이터 기술", question: "대용량 데이터를 HDFS로 분산 저장하고 MapReduce로 분산 처리하는 오픈소스 프레임워크를 쓰시오.", code: null, answer: "하둡", alt: ["Hadoop", "하둡(Hadoop)"], expl: "하둡은 빅데이터의 저장·처리를 위한 대표적 분산 프레임워크입니다." },
  { type: "단답형", field: "신기술", concept: "IoT", question: "각종 사물에 센서와 통신 기능을 내장해 인터넷으로 연결하는 기술을 쓰시오.", code: null, answer: "IoT", alt: ["사물인터넷", "iot", "사물 인터넷", "Internet of Things"], expl: "IoT(사물인터넷)는 사물 간 데이터를 주고받아 새로운 서비스를 만듭니다." },
  { type: "단답형", field: "신기술", concept: "DevOps", question: "개발(Development)과 운영(Operations)을 통합해 빌드·배포 주기를 단축하는 문화이자 방법론을 쓰시오.", code: null, answer: "DevOps", alt: ["데브옵스", "devops"], expl: "DevOps는 CI/CD 파이프라인 등으로 개발과 운영의 협업을 자동화합니다." },
  // ── 소프트웨어 개발 ──
  { type: "단답형", field: "소프트웨어 개발", concept: "모듈 결합도", question: "모듈과 모듈 사이의 상호 의존 정도를 나타내는 척도를 쓰시오. (낮을수록 좋음)", code: null, answer: "결합도", alt: ["Coupling", "결합도(Coupling)"], expl: "결합도는 낮게, 응집도는 높게 설계하는 것이 좋은 모듈화입니다." },
  { type: "단답형", field: "소프트웨어 개발", concept: "모듈 응집도", question: "하나의 모듈 내부 구성 요소들이 서로 관련된 정도를 나타내는 척도를 쓰시오. (높을수록 좋음)", code: null, answer: "응집도", alt: ["Cohesion", "응집도(Cohesion)"], expl: "응집도가 가장 높은 것은 기능적 응집도, 가장 낮은 것은 우연적 응집도입니다." },
  { type: "단답형", field: "소프트웨어 개발", concept: "모듈 결합도", question: "결합도 중 가장 낮아(좋아) 단순히 값(매개변수)만 주고받는 결합도를 쓰시오.", code: null, answer: "자료 결합도", alt: ["Data Coupling", "데이터 결합도", "자료결합도"], expl: "결합도 순서: 자료 < 스탬프 < 제어 < 외부 < 공통 < 내용 결합도." },
  { type: "단답형", field: "소프트웨어 개발", concept: "모듈 응집도", question: "응집도 중 가장 높아(좋아) 모듈이 단일 기능만 수행하는 응집도를 쓰시오.", code: null, answer: "기능적 응집도", alt: ["Functional Cohesion", "기능 응집도", "기능적응집도"], expl: "응집도 순서: 기능적 > 순차적 > 통신적 > 절차적 > 시간적 > 논리적 > 우연적." },
  { type: "단답형", field: "소프트웨어 개발", concept: "형상관리 도구", question: "소스코드의 변경 이력을 관리하는 대표적인 분산 버전 관리 시스템(DVCS)을 쓰시오.", code: null, answer: "Git", alt: ["git", "깃"], expl: "Git은 분산형, SVN은 중앙 집중형 버전 관리 시스템입니다." },
  { type: "단답형", field: "소프트웨어 개발", concept: "빌드 자동화 도구", question: "그루비(Groovy) 기반 스크립트로 빌드를 정의하는 오픈소스 빌드 자동화 도구를 쓰시오.", code: null, answer: "Gradle", alt: ["그래들", "gradle", "그레이들"], expl: "Gradle은 Groovy 기반 DSL을 사용하는 빌드 자동화 도구입니다." },
  { type: "단답형", field: "소프트웨어 개발", concept: "미들웨어", question: "운영체제와 응용 프로그램 사이에서 서로 다른 시스템 간의 통신과 연동을 담당하는 소프트웨어를 쓰시오.", code: null, answer: "미들웨어", alt: ["Middleware", "미들 웨어"], expl: "미들웨어에는 DB 미들웨어, TP 모니터, MOM, WAS 등이 있습니다." },
  { type: "단답형", field: "소프트웨어 개발", concept: "애자일 개발 방법론", question: "스프린트 단위로 개발을 반복하며 스크럼 마스터, 제품 백로그 등의 요소를 갖는 애자일 방법론을 쓰시오.", code: null, answer: "스크럼", alt: ["Scrum", "스크럼(Scrum)"], expl: "스크럼은 짧은 반복 주기(스프린트)와 일일 회의로 진행하는 애자일 기법입니다." },
  { type: "단답형", field: "소프트웨어 개발", concept: "애자일 개발 방법론", question: "의사소통, 단순성, 용기, 존중, 피드백의 5가지 가치를 강조하는 애자일 방법론을 쓰시오.", code: null, answer: "XP", alt: ["eXtreme Programming", "익스트림 프로그래밍", "xp"], expl: "XP는 짝 프로그래밍, 테스트 주도 개발 등 실천 방법을 강조합니다." },
  { type: "단답형", field: "소프트웨어 개발", concept: "코드 리팩토링", question: "프로그램의 외부 동작은 그대로 유지하면서 내부 구조를 개선하는 작업을 쓰시오.", code: null, answer: "리팩토링", alt: ["Refactoring", "리팩터링"], expl: "리팩토링은 가독성과 유지보수성을 높이며 기능 변경은 하지 않습니다." },
  // ── 프로그래밍 언어 (코드 실행 결과) ──
  { type: "코드 실행 결과", field: "프로그래밍 언어", concept: "파이썬 리스트와 슬라이싱", question: "다음 파이썬 코드의 실행 결과를 쓰시오.", code: "a = [1, 2, 3, 4, 5]\nprint(a[1:4])", answer: "[2, 3, 4]", alt: ["[2,3,4]"], expl: "슬라이싱 a[1:4]는 인덱스 1부터 3까지, 즉 2, 3, 4를 반환합니다." },
  { type: "코드 실행 결과", field: "프로그래밍 언어", concept: "형변환", question: "다음 자바 코드의 실행 결과를 쓰시오.", code: "int a = 5, b = 2;\nSystem.out.println(a / b);", answer: "2", alt: [], expl: "정수끼리의 나눗셈은 소수점을 버리므로 5/2는 2입니다." },
  { type: "코드 실행 결과", field: "프로그래밍 언어", concept: "재귀 함수", question: "다음 C 코드의 실행 결과를 쓰시오.", code: "#include <stdio.h>\nint main() {\n  int i, s = 0;\n  for (i = 1; i <= 5; i++) s += i;\n  printf(\"%d\", s);\n  return 0;\n}", answer: "15", alt: [], expl: "1부터 5까지의 합 1+2+3+4+5 = 15입니다." },
  { type: "코드 실행 결과", field: "프로그래밍 언어", concept: "파이썬 딕셔너리", question: "다음 파이썬 코드의 실행 결과를 쓰시오.", code: "d = {'a': 1, 'b': 2}\nd['c'] = 3\nprint(len(d))", answer: "3", alt: [], expl: "키 'c'가 추가되어 딕셔너리의 키 개수는 3이 됩니다." },
  { type: "코드 실행 결과", field: "프로그래밍 언어", concept: "파이썬 리스트와 슬라이싱", question: "다음 파이썬 코드의 실행 결과를 쓰시오.", code: "s = \"Hello World\"\nprint(s.split()[1])", answer: "World", alt: ["world"], expl: "split()은 공백 기준으로 나누므로 인덱스 1은 'World'입니다." },
  { type: "코드 실행 결과", field: "프로그래밍 언어", concept: "자바 배열과 반복문", question: "다음 자바 코드의 실행 결과를 쓰시오.", code: "int[] a = {1, 2, 3, 4};\nint s = 0;\nfor (int x : a) s += x;\nSystem.out.println(s);", answer: "10", alt: [], expl: "향상된 for문으로 배열 원소를 모두 더하면 1+2+3+4 = 10입니다." },
  { type: "코드 실행 결과", field: "프로그래밍 언어", concept: "자바 상속과 오버라이딩", question: "다음 자바 코드의 실행 결과를 쓰시오.", code: "String s = \"abcdef\";\nSystem.out.println(s.substring(2, 4));", answer: "cd", alt: [], expl: "substring(2, 4)는 인덱스 2부터 3까지, 즉 'cd'를 반환합니다." },
  { type: "코드 실행 결과", field: "프로그래밍 언어", concept: "C 포인터", question: "다음 C 코드의 실행 결과를 쓰시오.", code: "#include <stdio.h>\nint main() {\n  int a = 10;\n  int *p = &a;\n  *p = 20;\n  printf(\"%d\", a);\n  return 0;\n}", answer: "20", alt: [], expl: "포인터 p가 a를 가리키므로 *p = 20은 a의 값을 20으로 바꿉니다." },
  { type: "코드 실행 결과", field: "프로그래밍 언어", concept: "C 배열과 문자열", question: "다음 C 코드의 실행 결과를 쓰시오.", code: "#include <stdio.h>\nint main() {\n  int a[5] = {1, 2, 3, 4, 5};\n  printf(\"%d\", a[2] + a[4]);\n  return 0;\n}", answer: "8", alt: [], expl: "a[2]는 3, a[4]는 5이므로 합은 8입니다." },
  { type: "코드 실행 결과", field: "프로그래밍 언어", concept: "파이썬 리스트와 슬라이싱", question: "다음 파이썬 코드의 실행 결과를 쓰시오.", code: "s = 0\nfor i in range(1, 10, 2):\n    s += i\nprint(s)", answer: "25", alt: [], expl: "range(1,10,2)는 1,3,5,7,9이며 합은 25입니다." },
  { type: "코드 실행 결과", field: "프로그래밍 언어", concept: "조건문 결과 추적", question: "다음 자바 코드의 실행 결과를 쓰시오.", code: "int a = 7;\nSystem.out.println(a % 2 == 0 ? \"짝\" : \"홀\");", answer: "홀", alt: [], expl: "7은 2로 나눈 나머지가 1이므로 삼항 연산자 결과는 '홀'입니다." },
  { type: "코드 실행 결과", field: "프로그래밍 언어", concept: "파이썬 리스트와 슬라이싱", question: "다음 파이썬 코드의 실행 결과를 쓰시오.", code: "a = [i * i for i in range(4)]\nprint(a)", answer: "[0, 1, 4, 9]", alt: ["[0,1,4,9]"], expl: "리스트 컴프리헨션으로 0,1,2,3의 제곱을 담으면 [0, 1, 4, 9]입니다." },
];

function buildOfflineExam(field, count, seen = []) {
  const seenSet = new Set(seen);
  const inField = field === "전체 랜덤" ? OFFLINE_BANK : OFFLINE_BANK.filter((q) => q.field === field);
  const outField = OFFLINE_BANK.filter((q) => !inField.includes(q));
  // 우선순위: 분야 내 미출제 → 분야 밖 미출제 → 분야 내 기출제 → 분야 밖 기출제
  const ordered = [
    ...shuffle(inField.filter((q) => !seenSet.has(q.question))),
    ...shuffle(outField.filter((q) => !seenSet.has(q.question))),
    ...shuffle(inField.filter((q) => seenSet.has(q.question))),
    ...shuffle(outField.filter((q) => seenSet.has(q.question))),
  ];
  const picked = ordered.slice(0, count);
  return picked.map((q, i) => ({ ...q, id: i + 1 }));
}

/* AI 채점 불가 시 표기 비교로 자동 채점 */
const norm = (s) => String(s || "").toLowerCase().replace(/[\s`'".,()\[\]{}:;·]/g, "");
function localGrade(items) {
  return items.map(({ q, userAnswer }) => {
    const u = norm(userAnswer);
    const ok = !!u && [q.answer, ...(q.alt || [])].some((a) => norm(a) && u === norm(a));
    return {
      id: q.id,
      score: ok ? 1 : 0,
      explanation: q.expl || (ok ? "모범답안과 일치합니다." : "모범답안과 표기를 자동 비교해 채점했습니다."),
    };
  });
}

async function callClaudeOnce(prompt) {
  let res;
  try {
    res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });
  } catch (e) {
    throw new Error(`네트워크 연결 실패: ${e.message || e.name || "원인 미상"}`);
  }
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || `API 오류 (${res.status})`);
  const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
  if (!text.trim()) throw new Error("빈 응답");
  return text;
}

/* 일시적 서버 오류(Internal server error 등)에 대비해 최대 3회 자동 재시도 */
async function callClaude(prompt) {
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await callClaudeOnce(prompt);
    } catch (e) {
      lastErr = e;
      console.error(`AI 호출 실패 (시도 ${attempt + 1}/3):`, e.message);
      if (attempt < 2) await sleep(1500 * (attempt + 1));
    }
  }
  throw lastErr;
}

/* 잘린 JSON도 최대한 살려서 파싱 */
function parseJsonArray(text) {
  let t = text.replace(/```json|```/g, "").trim();
  const s = t.indexOf("[");
  if (s === -1) throw new Error("응답에 JSON이 없습니다");
  t = t.slice(s);
  // 1차: 마지막 ] 까지 그대로 시도
  const e = t.lastIndexOf("]");
  if (e !== -1) {
    try {
      return JSON.parse(t.slice(0, e + 1));
    } catch {}
  }
  // 2차: 뒤에서부터 완성된 객체(}) 단위로 잘라가며 복구
  let cut = t.lastIndexOf("}");
  while (cut > 0) {
    try {
      return JSON.parse(t.slice(0, cut + 1).replace(/,\s*$/, "") + "]");
    } catch {
      cut = t.lastIndexOf("}", cut - 1);
    }
  }
  console.error("파싱 실패 원문:", text);
  throw new Error("응답 형식 오류");
}

/* ───────────────────────── storage ───────────────────────── */
async function loadKey(key, fallback) {
  try {
    const r = await window.storage.get(key);
    return r ? JSON.parse(r.value) : fallback;
  } catch {
    return fallback;
  }
}
async function saveKey(key, value) {
  try {
    await window.storage.set(key, JSON.stringify(value));
  } catch (e) {
    console.error("저장 실패", e);
  }
}

/* ───────────────────────── 문제 생성 ───────────────────────── */
async function generateBatch(field, topics, difficulty, n, startId) {
  const types = shuffle(Q_TYPES).slice(0, n);
  const prompt = `당신은 정보처리기사 실기 시험 출제위원이다. 2020년 개정 이후 최신 출제 경향(전 문항 서술형·단답형)에 맞는 완전히 새로운 문제 ${n}개를 만들어라.

조건:
- 난이도: ${difficulty}
- 각 문제는 아래 개념 목록에서 서로 다른 개념 하나씩 사용: ${topics.join(", ")}
- 문제 유형 참고: ${types.join(", ")} (객관식 금지)
- 기출문제를 그대로 복사하지 말고 문장을 새로 구성할 것
- 정답이 하나로 명확해야 함
- 출력을 짧게: question은 2문장 이내, answer는 30자 이내, 해설 쓰지 말 것
- 코드 문제일 때만 code에 8줄 이내 코드, 아니면 null

아래 형식의 JSON 배열만 출력하고 다른 텍스트는 절대 쓰지 마라 (마크다운 금지):
[{"type":"단답형","field":"${field === "전체 랜덤" ? "해당 분야명" : field}","concept":"사용한 개념","question":"문제 지문","code":null,"answer":"모범답안","alt":["허용되는 다른 표기"]}]`;

  const text = await callClaude(prompt);
  const arr = parseJsonArray(text);
  return arr.slice(0, n).map((q, i) => ({
    id: startId + i,
    type: q.type || "단답형",
    field: q.field || field,
    concept: q.concept || "",
    question: q.question || "",
    code: q.code || null,
    answer: String(q.answer ?? ""),
    alt: Array.isArray(q.alt) ? q.alt : [],
  }));
}

async function generateExam(field, difficulty, count, onProgress) {
  // 배치별로 서로 다른 개념을 배분해 중복 생성 방지
  let pool;
  if (field === "전체 랜덤") {
    pool = shuffle(ALL_FIELDS.flatMap((f) => FIELD_TOPICS[f].map((t) => `${f}-${t}`)));
  } else {
    pool = shuffle(FIELD_TOPICS[field]);
    while (pool.length < count) pool = pool.concat(shuffle(FIELD_TOPICS[field]));
  }
  const BATCH = 3;
  const batches = [];
  let made = 0;
  while (made < count) {
    const n = Math.min(BATCH, count - made);
    batches.push({ n, topics: pool.slice(made, made + n), startId: made + 1 });
    made += n;
  }
  // 순차 요청: 동시 요청으로 인한 rate limit 회피
  let questions = [];
  let lastErr = null;
  for (let i = 0; i < batches.length; i++) {
    const b = batches[i];
    try {
      questions = questions.concat(await generateBatch(field, b.topics, difficulty, b.n, b.startId));
    } catch (e1) {
      await sleep(1200);
      try {
        questions = questions.concat(await generateBatch(field, b.topics, difficulty, b.n, b.startId));
      } catch (e2) {
        lastErr = e2;
        console.error("배치 생성 실패:", e2);
        // 첫 배치부터 실패하면 연결 불가로 보고 즉시 중단 → 내장 문제로 빠르게 전환
        if (i === 0 && questions.length === 0) throw e2;
      }
    }
    onProgress(i + 1, batches.length);
    if (i < batches.length - 1) await sleep(400);
  }
  // 부족분 1회 보충 시도
  if (questions.length > 0 && questions.length < count) {
    const need = count - questions.length;
    try {
      await sleep(400);
      questions = questions.concat(
        await generateBatch(field, shuffle(pool).slice(0, need), difficulty, need, questions.length + 1)
      );
    } catch (e) {
      console.error("보충 생성 실패:", e);
    }
  }
  if (questions.length === 0) throw new Error(lastErr ? lastErr.message : "생성 실패");
  questions = questions.slice(0, count);
  questions.forEach((q, i) => (q.id = i + 1));
  return questions;
}

/* ───────────────────────── 채점 ───────────────────────── */
async function gradeBatch(items) {
  const payload = items.map((it) => ({
    id: it.q.id,
    question: it.q.question,
    model_answer: it.q.answer,
    allowed: it.q.alt,
    user_answer: it.userAnswer || "(무응답)",
  }));
  const prompt = `정보처리기사 실기 채점관으로서 아래 답안을 채점하라.
규칙:
- score: 정답 1, 부분 정답 0.5, 오답 0
- 대소문자·띄어쓰기·한/영 표기·약어 차이는 의미가 같으면 정답 처리
- allowed 목록의 표기도 정답 처리
- explanation: 왜 그 답인지 한 문장으로 쉽게 (무응답도 해설 제공)

JSON 배열만 출력 (마크다운 금지):
[{"id":1,"score":1,"explanation":"해설"}]

답안 목록:
${JSON.stringify(payload)}`;
  const text = await callClaude(prompt);
  return parseJsonArray(text);
}

async function gradeExam(questions, answers, onProgress) {
  const items = questions.map((q) => ({ q, userAnswer: answers[q.id] }));
  const BATCH = 4;
  const batches = [];
  for (let i = 0; i < items.length; i += BATCH) batches.push(items.slice(i, i + BATCH));
  // 순차 요청 + 실패 시 표기 비교 채점으로 대체
  const results = [];
  for (let i = 0; i < batches.length; i++) {
    const b = batches[i];
    try {
      results.push(await gradeBatch(b));
    } catch {
      await sleep(1200);
      try {
        results.push(await gradeBatch(b));
      } catch (e2) {
        console.error("채점 배치 실패, 자동 비교 채점으로 대체:", e2);
        results.push(localGrade(b));
      }
    }
    onProgress(i + 1, batches.length);
    if (i < batches.length - 1) await sleep(400);
  }
  const flat = results.flat();
  const map = {};
  flat.forEach((g) => (map[g.id] = { score: Number(g.score) || 0, explanation: g.explanation || "" }));
  questions.forEach((q) => {
    if (!map[q.id]) map[q.id] = { score: 0, explanation: "채점 결과를 받지 못했습니다." };
  });
  return map;
}

/* ───────────────────────── 공용 소품 ───────────────────────── */
const Mark = ({ score }) => {
  const cls = score >= 1 ? "mark ok" : score > 0 ? "mark half" : "mark no";
  const ch = score >= 1 ? "○" : score > 0 ? "△" : "✕";
  return <span className={cls}>{ch}</span>;
};

const Stamp = ({ pass }) => (
  <div className={`stamp ${pass ? "pass" : "fail"}`}>{pass ? "합 격" : "불합격"}</div>
);

/* ───────────────────────── 메인 앱 ───────────────────────── */
export default function App() {
  const [view, setView] = useState("home"); // home | exam | result | history | detail | notes
  const [difficulty, setDifficulty] = useState("보통");
  const [count, setCount] = useState(10);
  const [field, setField] = useState("전체 랜덤");

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [grades, setGrades] = useState(null);
  const [examMeta, setExamMeta] = useState(null);

  const [records, setRecords] = useState([]);
  const [notes, setNotes] = useState([]);
  const [seenBank, setSeenBank] = useState([]);
  const [detail, setDetail] = useState(null);

  const [busy, setBusy] = useState(null); // {label, done, total}
  const [aiStatus, setAiStatus] = useState("checking"); // checking | ok | fail
  const [aiError, setAiError] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [submitWarn, setSubmitWarn] = useState(false);
  const topRef = useRef(null);

  useEffect(() => {
    (async () => {
      setRecords(await loadKey("exam-records", []));
      setNotes(await loadKey("wrong-notes", []));
      setSeenBank(await loadKey("seen-bank", []));
    })();
    checkAI();
  }, []);

  const checkAI = async () => {
    setAiStatus("checking");
    try {
      await callClaude("OK 두 글자만 답하라.");
      setAiStatus("ok");
      setAiError(null);
    } catch (e) {
      setAiStatus("fail");
      setAiError(e.message);
    }
  };

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth" });

  /* ── 시험 시작 ── */
  const startExam = async () => {
    setError(null);
    setNotice(null);
    setBusy({ label: "새 문제를 출제하는 중", done: 0, total: 1 });
    try {
      const qs = await generateExam(field, difficulty, count, (d, t) =>
        setBusy({ label: "새 문제를 출제하는 중", done: d, total: t })
      );
      setQuestions(qs);
      setAnswers({});
      setGrades(null);
      setSubmitWarn(false);
      setExamMeta({ field, difficulty, count: qs.length, date: new Date().toISOString() });
      setView("exam");
      scrollTop();
    } catch (e) {
      // AI 연결 실패 → 내장 문제은행으로 자동 전환 (이미 나온 문제 제외)
      const offline = buildOfflineExam(field, count, seenBank);
      if (offline.length > 0) {
        // 출제 이력 갱신: 전부 소진되면 초기화하고 이번 문제부터 다시 기록
        let newSeen = [...new Set([...seenBank, ...offline.map((q) => q.question)])];
        if (newSeen.length >= OFFLINE_BANK.length) newSeen = offline.map((q) => q.question);
        setSeenBank(newSeen);
        saveKey("seen-bank", newSeen);
        setQuestions(offline);
        setAnswers({});
        setGrades(null);
        setSubmitWarn(false);
        setExamMeta({ field, difficulty, count: offline.length, date: new Date().toISOString(), offline: true });
        setNotice(
          `AI 연결이 안 되어(${e.message}) 내장 문제 ${offline.length}개로 출제했습니다. PC 브라우저에서 claude.ai에 로그인해 이 앱을 열면 AI가 매번 새 문제를 만들어드립니다.`
        );
        setView("exam");
        scrollTop();
      } else {
        setError(`문제 생성에 실패했습니다 (${e.message}). 잠시 후 다시 시도해주세요.`);
      }
    } finally {
      setBusy(null);
    }
  };

  /* ── 제출·채점 ── */
  const submitExam = async () => {
    const blank = questions.filter((q) => !(answers[q.id] || "").trim()).length;
    if (blank > 0 && !submitWarn) {
      setSubmitWarn(true);
      return;
    }
    setSubmitWarn(false);
    setError(null);
    setBusy({ label: "답안을 채점하는 중", done: 0, total: 1 });
    try {
      const g = await gradeExam(questions, answers, (d, t) =>
        setBusy({ label: "답안을 채점하는 중", done: d, total: t })
      );
      const earned = questions.reduce((s, q) => s + (g[q.id]?.score || 0), 0);
      const score = Math.round((earned / questions.length) * 100);
      const pass = score >= 60;

      const id = `exam-${Date.now()}`;
      const record = {
        id,
        title: `실전 모의고사 ${records.length + 1}회`,
        date: examMeta.date,
        field: examMeta.field,
        difficulty: examMeta.difficulty,
        count: questions.length,
        score,
        pass,
      };
      const detailData = { record, questions, answers, grades: g };
      const newRecords = [record, ...records];

      const wrongOnes = questions
        .filter((q) => (g[q.id]?.score || 0) < 1)
        .map((q) => ({
          noteId: `${id}-q${q.id}`,
          examTitle: record.title,
          date: examMeta.date,
          q,
          userAnswer: answers[q.id] || "",
          explanation: g[q.id]?.explanation || "",
          conceptText: null,
          resolved: false,
        }));
      const newNotes = [...wrongOnes, ...notes];

      setGrades({ map: g, score, pass, recordId: id });
      setRecords(newRecords);
      setNotes(newNotes);
      await saveKey(`exam-detail:${id}`, detailData);
      await saveKey("exam-records", newRecords);
      await saveKey("wrong-notes", newNotes);
      setView("result");
      scrollTop();
    } catch (e) {
      setError("채점에 실패했습니다. 다시 제출해주세요.");
    } finally {
      setBusy(null);
    }
  };

  /* ── 기록 상세 ── */
  const openDetail = async (rec) => {
    setBusy({ label: "기록을 불러오는 중", done: 0, total: 1 });
    const d = await loadKey(`exam-detail:${rec.id}`, null);
    setBusy(null);
    if (!d) {
      setError("상세 기록을 찾을 수 없습니다.");
      return;
    }
    setDetail(d);
    setView("detail");
    scrollTop();
  };

  /* ── 오답노트 동작 ── */
  const retryNote = async (note, ans) => {
    if (!ans.trim()) return;
    setBusy({ label: "다시 채점하는 중", done: 0, total: 1 });
    let g;
    try {
      const res = await gradeBatch([{ q: note.q, userAnswer: ans }]);
      g = res[0] || { score: 0, explanation: "" };
    } catch {
      g = localGrade([{ q: note.q, userAnswer: ans }])[0];
    }
    try {
      const updated = notes.map((n) =>
        n.noteId === note.noteId
          ? { ...n, userAnswer: ans, explanation: g.explanation || n.explanation, resolved: (g.score || 0) >= 1 }
          : n
      );
      setNotes(updated);
      await saveKey("wrong-notes", updated);
    } catch {
      setError("채점에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setBusy(null);
    }
  };

  const loadConcept = async (note) => {
    setBusy({ label: "관련 개념을 정리하는 중", done: 0, total: 1 });
    try {
      const text = await callClaude(
        `정보처리기사 수험생에게 "${note.q.concept || note.q.field}" 개념을 3~4문장으로 쉽고 정확하게 설명하라. 시험에 자주 나오는 포인트 1개를 마지막에 덧붙여라. 설명 텍스트만 출력.`
      );
      const updated = notes.map((n) => (n.noteId === note.noteId ? { ...n, conceptText: text.trim() } : n));
      setNotes(updated);
      await saveKey("wrong-notes", updated);
    } catch {
      setError("개념 설명을 불러오지 못했습니다.");
    } finally {
      setBusy(null);
    }
  };

  const deleteNote = async (noteId) => {
    const updated = notes.filter((n) => n.noteId !== noteId);
    setNotes(updated);
    await saveKey("wrong-notes", updated);
  };

  /* ───────── 렌더 ───────── */
  return (
    <div className="wrap" ref={topRef}>
      <StyleBlock />
      <header className="hdr">
        <div className="hdr-eyebrow">국가기술자격 · 실기 대비</div>
        <h1 className="hdr-title">
          정보처리기사 <span className="hl">문제은행</span>
        </h1>
        <nav className="tabs">
          {[
            ["home", "문제 풀기"],
            ["notes", `오답노트${notes.filter((n) => !n.resolved).length ? ` ${notes.filter((n) => !n.resolved).length}` : ""}`],
            ["history", "시험 기록"],
          ].map(([v, label]) => (
            <button
              key={v}
              className={`tab ${view === v || (v === "home" && ["exam", "result"].includes(view)) || (v === "history" && view === "detail") ? "on" : ""}`}
              onClick={() => {
                setError(null);
                setView(v);
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      {error && (
        <div className="alert">
          {error} <button className="link" onClick={() => setError(null)}>닫기</button>
        </div>
      )}
      {notice && (
        <div className="info">
          {notice} <button className="link" onClick={() => setNotice(null)}>닫기</button>
        </div>
      )}

      {busy && (
        <div className="busy">
          <div className="busy-label">{busy.label}…</div>
          <div className="bar">
            <div className="bar-fill" style={{ width: `${busy.total ? Math.max(8, (busy.done / busy.total) * 100) : 8}%` }} />
          </div>
          <div className="busy-sub">{busy.total > 1 ? `${busy.done} / ${busy.total} 묶음 완료` : "잠시만 기다려주세요"}</div>
        </div>
      )}

      {/* ── 홈: 시험 설정 ── */}
      {view === "home" && !busy && (
        <section className="card">
          {questions.length > 0 && !grades && (
            <div className="resume">
              풀던 시험이 있습니다 ({questions.filter((q) => (answers[q.id] || "").trim()).length}/{questions.length} 작성)
              <button className="secondary sm" onClick={() => setView("exam")}>이어서 풀기</button>
            </div>
          )}
          <h2 className="sec-title">모의고사 설정</h2>
          <div className={`ai-status ${aiStatus}`}>
            <span className="dot" />
            {aiStatus === "checking" && "AI 연결 확인 중…"}
            {aiStatus === "ok" && "AI 출제 가능 — 매번 새로운 문제가 생성됩니다"}
            {aiStatus === "fail" && (
              <span>
                AI 연결 불가{aiError ? ` (${aiError})` : ""} — 일시적 서버 오류라면 잠시 후 "다시 확인"을 눌러보세요.
                연결이 안 되어도 내장 문제 103개로 학습은 가능합니다.
              </span>
            )}
            {aiStatus !== "checking" && (
              <button className="link" onClick={checkAI}>다시 확인</button>
            )}
          </div>
          <div className="opt-group">
            <div className="opt-label">난이도</div>
            <div className="chips">
              {["쉬움", "보통", "어려움"].map((d) => (
                <button key={d} className={`chip ${difficulty === d ? "sel" : ""}`} onClick={() => setDifficulty(d)}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="opt-group">
            <div className="opt-label">문제 수</div>
            <div className="chips">
              {[10, 20].map((c) => (
                <button key={c} className={`chip ${count === c ? "sel" : ""}`} onClick={() => setCount(c)}>
                  {c}문제
                </button>
              ))}
            </div>
          </div>
          <div className="opt-group">
            <div className="opt-label">출제 분야</div>
            <div className="chips">
              {["전체 랜덤", ...ALL_FIELDS].map((f) => (
                <button key={f} className={`chip ${field === f ? "sel" : ""}`} onClick={() => setField(f)}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <button className="primary" onClick={startExam}>
            새 문제로 시험 시작
          </button>
          <div className="btn-row center">
            <button
              className="link"
              onClick={async () => {
                setError(null);
                setNotice(null);
                setBusy({ label: "AI 연결을 확인하는 중", done: 0, total: 1 });
                try {
                  await callClaude("숫자 1만 출력하라.");
                  setNotice("AI 연결 정상! 새 문제 출제가 가능합니다.");
                } catch (e) {
                  setError(`AI 연결 불가 — ${e.message}. claude.ai 웹사이트(브라우저)에서 이 아티팩트를 열면 해결될 수 있습니다. 연결이 안 되어도 내장 문제 103개로 학습은 가능합니다.`);
                } finally {
                  setBusy(null);
                }
              }}
            >
              AI 연결 테스트
            </button>
          </div>
          <p className="hint">기출을 복사하지 않고 매번 새로 출제합니다 · 60점 이상 합격 · 결과는 자동 저장</p>
        </section>
      )}

      {/* ── 시험 화면 ── */}
      {view === "exam" && (
        <section>
          <div className="exam-head">
            <div>
              <span className="badge">{examMeta.field}</span>
              <span className="badge">{examMeta.difficulty}</span>
              <span className="badge">{questions.length}문제</span>
              {examMeta.offline && <span className="badge off">내장 문제</span>}
            </div>
            <div className="answered">
              {questions.filter((q) => (answers[q.id] || "").trim()).length} / {questions.length} 작성
            </div>
          </div>
          {questions.map((q) => (
            <div className="card q-card" key={q.id}>
              <div className="q-top">
                <span className="q-num">문제 {q.id}</span>
                <span className="q-type">{q.type} · {q.field}</span>
              </div>
              <p className="q-text">{q.question}</p>
              {q.code && <pre className="code">{q.code}</pre>}
              <textarea
                className="ans"
                rows={2}
                placeholder="답안을 작성하세요"
                value={answers[q.id] || ""}
                onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
              />
            </div>
          ))}
          {!busy && (
            <>
              {submitWarn && (
                <div className="alert">
                  아직 {questions.filter((q) => !(answers[q.id] || "").trim()).length}문제가 비어 있습니다. 한 번 더
                  누르면 그대로 제출됩니다.
                </div>
              )}
              <button className="primary" onClick={submitExam}>
                {submitWarn ? "그대로 제출하기" : "답안 제출하고 채점받기"}
              </button>
            </>
          )}
        </section>
      )}

      {/* ── 결과 화면 ── */}
      {view === "result" && grades && (
        <section>
          <div className="card score-card">
            <Stamp pass={grades.pass} />
            <div className="score-num">
              {grades.score}
              <span className="score-unit">점</span>
            </div>
            <div className="score-sub">
              {grades.pass ? "합격 기준(60점)을 넘었습니다" : "60점 미만으로 불합격입니다"} · 결과와 오답이 자동
              저장되었습니다
            </div>
          </div>
          {questions.map((q) => {
            const g = grades.map[q.id];
            return (
              <div className="card q-card graded" key={q.id}>
                <div className="q-top">
                  <span className="q-num">
                    <Mark score={g.score} /> 문제 {q.id}
                  </span>
                  <span className="q-type">{q.type} · {q.field}</span>
                </div>
                <p className="q-text">{q.question}</p>
                {q.code && <pre className="code">{q.code}</pre>}
                <div className="row">
                  <span className="row-k">내 답안</span>
                  <span className={`row-v ${g.score >= 1 ? "" : "wrong"}`}>{answers[q.id]?.trim() || "무응답"}</span>
                </div>
                <div className="row">
                  <span className="row-k">모범답안</span>
                  <span className="row-v strong">{q.answer}</span>
                </div>
                <div className="expl">{g.explanation}</div>
              </div>
            );
          })}
          <div className="btn-row">
            <button className="primary" onClick={() => setView("home")}>새 시험 보기</button>
            <button className="secondary" onClick={() => setView("notes")}>오답노트 확인</button>
          </div>
        </section>
      )}

      {/* ── 시험 기록 ── */}
      {view === "history" && (
        <section className="card">
          <h2 className="sec-title">시험 기록</h2>
          {records.length === 0 && <p className="empty">아직 응시 기록이 없습니다. 첫 모의고사를 시작해보세요.</p>}
          {records.map((r) => (
            <div className="rec" key={r.id}>
              <div className="rec-main">
                <div className="rec-title">{r.title}</div>
                <div className="rec-meta">
                  {fmtDate(r.date)} · {r.field} · {r.difficulty} · {r.count}문제
                </div>
              </div>
              <div className={`rec-score ${r.pass ? "p" : "f"}`}>
                {r.score}점<span className="rec-pf">{r.pass ? "합격" : "불합격"}</span>
              </div>
              <button className="secondary sm" onClick={() => openDetail(r)}>상세보기</button>
            </div>
          ))}
        </section>
      )}

      {/* ── 기록 상세 ── */}
      {view === "detail" && detail && (
        <section>
          <div className="card score-card">
            <Stamp pass={detail.record.pass} />
            <div className="detail-title">{detail.record.title}</div>
            <div className="score-num">
              {detail.record.score}
              <span className="score-unit">점</span>
            </div>
            <div className="score-sub">
              {fmtDate(detail.record.date)} · {detail.record.field} · {detail.record.difficulty}
            </div>
          </div>
          {detail.questions.map((q) => {
            const g = detail.grades[q.id] || { score: 0, explanation: "" };
            return (
              <div className="card q-card graded" key={q.id}>
                <div className="q-top">
                  <span className="q-num">
                    <Mark score={g.score} /> 문제 {q.id}
                  </span>
                  <span className="q-type">{q.type} · {q.field}</span>
                </div>
                <p className="q-text">{q.question}</p>
                {q.code && <pre className="code">{q.code}</pre>}
                <div className="row">
                  <span className="row-k">내 답안</span>
                  <span className={`row-v ${g.score >= 1 ? "" : "wrong"}`}>
                    {(detail.answers[q.id] || "").trim() || "무응답"}
                  </span>
                </div>
                <div className="row">
                  <span className="row-k">모범답안</span>
                  <span className="row-v strong">{q.answer}</span>
                </div>
                <div className="expl">{g.explanation}</div>
              </div>
            );
          })}
          <button className="secondary" onClick={() => setView("history")}>기록 목록으로</button>
        </section>
      )}

      {/* ── 오답노트 ── */}
      {view === "notes" && (
        <NotesView notes={notes} onRetry={retryNote} onConcept={loadConcept} onDelete={deleteNote} busy={!!busy} />
      )}

      <footer className="ftr">모든 기록은 이 기기에 자동 저장됩니다 · AI 생성 문제는 검증 후 학습에 활용하세요</footer>
    </div>
  );
}

/* ───────────────────────── 오답노트 뷰 ───────────────────────── */
function NotesView({ notes, onRetry, onConcept, onDelete, busy }) {
  const [openId, setOpenId] = useState(null); // 해설 열림
  const [retryId, setRetryId] = useState(null);
  const [retryAns, setRetryAns] = useState("");
  const active = notes.filter((n) => !n.resolved);
  const solved = notes.filter((n) => n.resolved);

  const renderNote = (n) => (
    <div className={`card q-card note ${n.resolved ? "solved" : ""}`} key={n.noteId}>
      <div className="q-top">
        <span className="q-num">
          <Mark score={n.resolved ? 1 : 0} /> {n.q.field}
        </span>
        <span className="q-type">{n.examTitle} · {fmtDate(n.date)}</span>
      </div>
      <p className="q-text">{n.q.question}</p>
      {n.q.code && <pre className="code">{n.q.code}</pre>}
      <div className="row">
        <span className="row-k">{n.resolved ? "재시도 답안" : "당시 답안"}</span>
        <span className={`row-v ${n.resolved ? "" : "wrong"}`}>{n.userAnswer.trim() || "무응답"}</span>
      </div>

      {openId === n.noteId && (
        <>
          <div className="row">
            <span className="row-k">모범답안</span>
            <span className="row-v strong">{n.q.answer}</span>
          </div>
          <div className="expl">{n.explanation}</div>
        </>
      )}
      {n.conceptText && (
        <div className="concept">
          <div className="concept-k">관련 개념 · {n.q.concept || n.q.field}</div>
          {n.conceptText}
        </div>
      )}

      {retryId === n.noteId ? (
        <div className="retry-box">
          <textarea className="ans" rows={2} placeholder="다시 풀어보세요" value={retryAns} onChange={(e) => setRetryAns(e.target.value)} />
          <div className="btn-row">
            <button className="primary sm" disabled={busy} onClick={() => { onRetry(n, retryAns); setRetryId(null); setRetryAns(""); }}>
              채점받기
            </button>
            <button className="secondary sm" onClick={() => setRetryId(null)}>취소</button>
          </div>
        </div>
      ) : (
        <div className="btn-row">
          {!n.resolved && (
            <button className="secondary sm" onClick={() => { setRetryId(n.noteId); setRetryAns(""); }}>다시 풀기</button>
          )}
          <button className="secondary sm" onClick={() => setOpenId(openId === n.noteId ? null : n.noteId)}>
            {openId === n.noteId ? "해설 닫기" : "해설 보기"}
          </button>
          {!n.conceptText && (
            <button className="secondary sm" disabled={busy} onClick={() => onConcept(n)}>관련 개념 보기</button>
          )}
          <button className="link" onClick={() => onDelete(n.noteId)}>삭제</button>
        </div>
      )}
    </div>
  );

  return (
    <section>
      <div className="card">
        <h2 className="sec-title">오답노트</h2>
        {notes.length === 0 && <p className="empty">틀린 문제가 없습니다. 시험을 보면 오답이 자동으로 모입니다.</p>}
        {active.length > 0 && <div className="note-sec">복습할 문제 {active.length}개</div>}
      </div>
      {active.map(renderNote)}
      {solved.length > 0 && (
        <>
          <div className="note-sec pad">다시 풀어서 해결한 문제 {solved.length}개</div>
          {solved.map(renderNote)}
        </>
      )}
    </section>
  );
}

/* ───────────────────────── 스타일 ───────────────────────── */
function StyleBlock() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&family=IBM+Plex+Mono:wght@400;600&display=swap');
      :root{
        --paper:#F1F3EE; --sheet:#FFFFFF; --ink:#1C2431; --sub:#5D6672;
        --line:#D9DED4; --pen:#2D5BE3; --red:#D9432F; --hl:#FFE566; --ok:#1E7B4F;
      }
      *{box-sizing:border-box}
      .wrap{min-height:100vh;background:var(--paper);color:var(--ink);
        font-family:'IBM Plex Sans KR',-apple-system,'Apple SD Gothic Neo',sans-serif;
        max-width:760px;margin:0 auto;padding:20px 16px 40px;
        background-image:repeating-linear-gradient(transparent,transparent 31px,rgba(28,36,49,.035) 32px);}
      .hdr{margin-bottom:14px}
      .hdr-eyebrow{font-family:'IBM Plex Mono',monospace;font-size:11px;letter-spacing:.18em;color:var(--sub);margin-bottom:4px}
      .hdr-title{font-size:26px;font-weight:700;margin:0 0 12px;letter-spacing:-.01em}
      .hl{background:linear-gradient(transparent 55%, var(--hl) 55%);padding:0 2px}
      .tabs{display:flex;gap:6px;border-bottom:2px solid var(--ink)}
      .tab{appearance:none;border:none;background:transparent;font:inherit;font-weight:500;font-size:14px;
        padding:8px 12px;color:var(--sub);cursor:pointer;border-radius:6px 6px 0 0}
      .tab.on{background:var(--ink);color:#fff}
      .tab:focus-visible,.chip:focus-visible,button:focus-visible{outline:2px solid var(--pen);outline-offset:2px}
      .card{background:var(--sheet);border:1px solid var(--line);border-radius:10px;padding:18px;margin:14px 0;
        box-shadow:0 1px 0 rgba(28,36,49,.05)}
      .sec-title{font-size:17px;font-weight:700;margin:0 0 14px}
      .opt-group{margin-bottom:16px}
      .opt-label{font-family:'IBM Plex Mono',monospace;font-size:11px;letter-spacing:.14em;color:var(--sub);margin-bottom:8px}
      .chips{display:flex;flex-wrap:wrap;gap:8px}
      .chip{appearance:none;font:inherit;font-size:13.5px;padding:7px 13px;border-radius:999px;cursor:pointer;
        border:1px solid var(--line);background:#fff;color:var(--ink)}
      .chip.sel{background:var(--ink);border-color:var(--ink);color:#fff;font-weight:500}
      .primary{appearance:none;font:inherit;font-weight:700;font-size:15px;width:100%;padding:14px;border-radius:10px;
        border:none;background:var(--pen);color:#fff;cursor:pointer;margin-top:4px}
      .primary:disabled{opacity:.5}
      .secondary{appearance:none;font:inherit;font-size:14px;padding:10px 14px;border-radius:8px;cursor:pointer;
        border:1px solid var(--ink);background:#fff;color:var(--ink)}
      .sm{padding:7px 12px;font-size:13px;width:auto;margin-top:0}
      .primary.sm{width:auto}
      .link{appearance:none;border:none;background:none;font:inherit;font-size:13px;color:var(--sub);
        text-decoration:underline;cursor:pointer;padding:6px 4px}
      .hint{font-size:12.5px;color:var(--sub);margin:10px 0 0;text-align:center}
      .alert{background:#FBEAE7;border:1px solid var(--red);color:var(--red);border-radius:8px;padding:10px 14px;
        font-size:14px;margin:12px 0;display:flex;justify-content:space-between;align-items:center;gap:8px}
      .info{background:#FFFBE6;border:1px solid #C9B458;color:#6B5D14;border-radius:8px;padding:10px 14px;
        font-size:13.5px;margin:12px 0;display:flex;justify-content:space-between;align-items:center;gap:8px}
      .badge.off{background:var(--hl);border-color:#C9B458}
      .busy{margin:18px 0;text-align:center}
      .busy-label{font-weight:700;font-size:15px;margin-bottom:10px}
      .bar{height:8px;background:#E3E6DE;border-radius:99px;overflow:hidden;border:1px solid var(--line)}
      .bar-fill{height:100%;background:var(--pen);border-radius:99px;transition:width .5s ease}
      .busy-sub{font-family:'IBM Plex Mono',monospace;font-size:11px;color:var(--sub);margin-top:8px}
      .exam-head{display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:8px;flex-wrap:wrap}
      .badge{display:inline-block;font-family:'IBM Plex Mono',monospace;font-size:11px;border:1px solid var(--ink);
        border-radius:4px;padding:3px 7px;margin-right:6px;background:#fff}
      .answered{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--sub)}
      .q-card{padding:16px}
      .q-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px;flex-wrap:wrap}
      .q-num{font-weight:700;font-size:14.5px;display:flex;align-items:center;gap:6px}
      .q-type{font-family:'IBM Plex Mono',monospace;font-size:11px;color:var(--sub)}
      .q-text{margin:0 0 10px;line-height:1.65;font-size:15px;white-space:pre-wrap}
      .code{font-family:'IBM Plex Mono',monospace;font-size:12.5px;line-height:1.6;background:#1C2431;color:#EDEFE9;
        border-radius:8px;padding:12px 14px;overflow-x:auto;margin:0 0 10px;white-space:pre}
      .ans{width:100%;font:inherit;font-size:14.5px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;
        background:#FDFDFB;resize:vertical;line-height:1.5}
      .ans:focus{outline:2px solid var(--pen);border-color:var(--pen)}
      .mark{font-weight:700;font-size:18px;line-height:1}
      .mark.ok{color:var(--red)} .mark.half{color:var(--red)} .mark.no{color:var(--red)}
      .row{display:flex;gap:10px;font-size:14px;margin:6px 0;align-items:baseline}
      .row-k{flex:0 0 64px;font-family:'IBM Plex Mono',monospace;font-size:11px;color:var(--sub);letter-spacing:.04em}
      .row-v{white-space:pre-wrap;word-break:break-word}
      .row-v.wrong{color:var(--red);text-decoration:line-through;text-decoration-thickness:1.5px}
      .row-v.strong{font-weight:700;background:linear-gradient(transparent 60%, var(--hl) 60%)}
      .expl{font-size:13.5px;line-height:1.6;color:#3A4453;background:#F4F6F1;border-left:3px solid var(--pen);
        border-radius:0 8px 8px 0;padding:10px 12px;margin-top:10px;white-space:pre-wrap}
      .score-card{text-align:center;position:relative;padding:30px 18px}
      .score-num{font-family:'IBM Plex Mono',monospace;font-size:56px;font-weight:600;letter-spacing:-.02em}
      .score-unit{font-size:20px;margin-left:4px;font-family:'IBM Plex Sans KR',sans-serif}
      .score-sub{font-size:13px;color:var(--sub);margin-top:6px}
      .detail-title{font-weight:700;font-size:16px;margin-bottom:4px}
      .stamp{position:absolute;top:14px;right:14px;transform:rotate(8deg);
        font-weight:700;font-size:17px;letter-spacing:.2em;padding:8px 12px;border-radius:6px;
        border:3px double currentColor;opacity:.9}
      .stamp.pass{color:var(--red)} .stamp.fail{color:#3A4453}
      .btn-row{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;align-items:center}
      .btn-row.center{justify-content:center;margin-top:6px}
      .rec{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px dashed var(--line);flex-wrap:wrap}
      .rec:last-child{border-bottom:none}
      .rec-main{flex:1;min-width:160px}
      .rec-title{font-weight:700;font-size:14.5px}
      .rec-meta{font-size:12px;color:var(--sub);margin-top:2px}
      .rec-score{font-family:'IBM Plex Mono',monospace;font-weight:600;font-size:18px;text-align:right}
      .rec-score.p{color:var(--ok)} .rec-score.f{color:var(--red)}
      .rec-pf{display:block;font-size:10.5px;letter-spacing:.1em}
      .empty{color:var(--sub);font-size:14px;margin:4px 0}
      .resume{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;
        background:#EEF2FF;border:1px solid var(--pen);border-radius:8px;padding:10px 12px;
        font-size:13.5px;margin-bottom:14px}
      .ai-status{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;color:var(--sub);
        border:1px dashed var(--line);border-radius:8px;padding:8px 10px;margin-bottom:16px}
      .ai-status .dot{width:9px;height:9px;border-radius:50%;flex:0 0 auto}
      .ai-status.checking .dot{background:#C9B458}
      .ai-status.ok .dot{background:var(--ok)}
      .ai-status.fail .dot{background:var(--red)}
      .ai-status.ok{color:#1E5B3F;border-color:#B9D8C6;background:#F1F8F3}
      .ai-status.fail{color:#7A3A30;border-color:#E5B8B0;background:#FBF1EF}
      .note.solved{opacity:.72}
      .note-sec{font-family:'IBM Plex Mono',monospace;font-size:12px;color:var(--sub);letter-spacing:.08em}
      .note-sec.pad{margin:20px 0 4px}
      .concept{background:#FFFBE6;border:1px solid #EAD87E;border-radius:8px;padding:10px 12px;margin-top:10px;
        font-size:13.5px;line-height:1.6;white-space:pre-wrap}
      .concept-k{font-family:'IBM Plex Mono',monospace;font-size:11px;color:#8A7A1E;letter-spacing:.08em;margin-bottom:4px}
      .retry-box{margin-top:10px}
      .ftr{text-align:center;font-size:11.5px;color:var(--sub);margin-top:28px;font-family:'IBM Plex Mono',monospace}
      @media (prefers-reduced-motion: reduce){.bar-fill{transition:none}}
    `}</style>
  );
}
