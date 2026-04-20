import json

# 读取原文件
with open('mock-categories.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# 写入 JSON Lines 格式
with open('categories.json', 'w', encoding='utf-8') as f:
    for item in data:
        f.write(json.dumps(item, ensure_ascii=False) + '\n')

print("转换完成！生成 warehouses.jsonl")