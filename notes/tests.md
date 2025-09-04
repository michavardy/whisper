# Tests

a small example of how to test backend
```python
mishmish@orchard ~/projects/whisper (master) $ docker exec -it d5cb518f5696 sh
# /bin/bash
root@d5cb518f5696:/app# curl localhost:5000/health
bash: curl: command not found
root@d5cb518f5696:/app# python -c "import http.client; conn = http.client.HTTPConnection('localhost', 5000); conn.request('GET', '/health'); resp = conn.getresponse(); print(resp.status, resp.read().decode())"
200 {"status":"ok"}
root@d5cb518f5696:/app# 
```

for frontend I just went to localhost/3000 and checked that it returned
