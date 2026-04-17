# API リファレンス

## 概要

現在のバックエンド（Flask）はページ配信のみを行い、REST API エンドポイントは提供していません。
タイマーロジックはすべてフロントエンド（JavaScript）で完結しており、サーバー通信は不要です。

---

## HTTP エンドポイント

### `GET /`

メインページ（`index.html`）を返します。

**リクエスト**

```
GET / HTTP/1.1
```

**レスポンス**

| ステータスコード | 説明 |
|---|---|
| `200 OK` | `index.html` を HTML として返す |

**レスポンスヘッダー**

```
Content-Type: text/html; charset=utf-8
```

**実装箇所**: `app.py`

```python
@app.route("/")
def index():
    return render_template("index.html")
```

---

## 補足

タイマーの状態管理・カウントダウン・進捗データの保存はすべてクライアントサイドで行います。
サーバーへのデータ送受信は一切発生しません。詳細は [frontend.md](./frontend.md) を参照してください。
