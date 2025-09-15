# How To Find Your Movie

---

## 專案介紹：

[demo](https://how-to-find-your-movie.web.app/)

串接 tmdb api 去抓取電影的資料
使用者可以收藏喜歡的電影
在不知道要看什麼的時候，由程式隨機幫你從收藏清單中選擇一部來看 🥳 🎉

## 技術棧

#### 功能面：

- 無限滾動實作: IntersectionObserver
- 檢查 api 回傳格式、預設基本scehma、即便 api 回應格式不是預期的，也能做後續處理 : zod adapter 處理 api response
- api response cache: useSwr 機制
- 拖拉式的排序功能

#### 主要開發框架/套件

- React typescript vite

- tailwind

#### 部署

- firebase hosting

#### API 存取使用 swr 做 cache

- swr

#### Drag & Drop

- @dnd-kit/core

#### 狀態管理有使用到

- zustand

#### type 轉換處理有使用到

- zod

---

## 專案開發流程

主要分三段開發進行：

1. MVP 快速架構專案期間
2. 重構元件/頁面期間
3. 優化細節、部署

---
