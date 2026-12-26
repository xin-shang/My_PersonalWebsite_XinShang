/**
 * 所有 JSON 数据的请求。内容 JSON 只请求并解析一次。
*/

let articleDataPromise;

export function fetchArticleData() {
        if (!articleDataPromise) {
                articleDataPromise = fetch('data/article.json')
                        .then(response => response.json())
                        .catch(error => {
                                articleDataPromise = undefined;
                                console.error('Error:', error);
                        });
        }

        return articleDataPromise;
}
