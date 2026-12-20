import os
import tempfile
import unittest
from unittest.mock import patch

from argon2 import PasswordHasher
from fastapi.testclient import TestClient


class StateTest(unittest.TestCase):
    def test_private_data(self):
        with tempfile.TemporaryDirectory() as temp, patch.dict(os.environ, {
            'DATA_DIR':temp, 'DATABASE_URL':'', 'PUBLIC_ORIGIN':'',
            'PASSWORD_HASH':PasswordHasher().hash('offline test only')
        }):
            import server
            with TestClient(server.app) as c:
                c.headers.update({'X-App':server.NAME})
                self.assertEqual(c.get('/api/state').status_code,401)
                self.assertEqual(c.post('/api/login',content='wrong').status_code,401)
                self.assertEqual(c.post('/api/login',content='offline test only').status_code,204)
                self.assertEqual(c.get('/api/state').json(),dict(version=0,data=None))
                item = dict(tasks=[],projects=[],notes={'1':'روز'},clock={},sessions=[]) if server.NAME=='Planner' else dict(accounts=[],tx=[],bills=[],budgets=[],goals=[])
                payload = dict(version=0,data=item)
                self.assertEqual(c.put('/api/state',json=payload,headers={'Origin':'https://example.org'}).status_code,403)
                self.assertEqual(c.put('/api/state',json=payload).status_code,200)
                self.assertEqual(c.put('/api/state',json=payload).status_code,409)
                self.assertEqual(c.get('/api/state').json()['data'],item)
                c.post('/api/logout')
                self.assertEqual(c.get('/api/state').status_code,401)


if __name__=='__main__':
    unittest.main()
