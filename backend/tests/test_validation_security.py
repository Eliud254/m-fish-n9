import pytest
import json
from api.models import AuditLog


@pytest.mark.django_db
class TestValidationAndSecurity:

    def test_standardized_error_envelope_on_401(self, client):
        res = client.post('/api/auth/token/', data=json.dumps({'email': 'invalid@test.com', 'password': 'wrong'}), content_type='application/json')
        assert res.status_code == 401
        data = res.json()
        assert data['success'] is False
        assert 'error' in data
        assert 'status_code' in data
        assert data['error'] == 'Invalid credentials'

    def test_audit_log_update_immutability(self, db):
        log = AuditLog.objects.create(
            actor=None, action=AuditLog.ACTION_LOGIN, resource_type='User', resource_id='1', notes='Initial'
        )
        with pytest.raises(ValueError) as exc:
            log.notes = 'Updated notes'
            log.save()
        assert 'immutable' in str(exc.value)

    def test_audit_log_delete_immutability(self, db):
        log = AuditLog.objects.create(
            actor=None, action=AuditLog.ACTION_LOGIN, resource_type='User', resource_id='1', notes='Initial'
        )
        with pytest.raises(ValueError) as exc:
            log.delete()
        assert 'immutable' in str(exc.value)

    def test_rate_limiting_auth_endpoint(self, client):
        throttled = False
        for i in range(10):
            res = client.post('/api/auth/token/', data=json.dumps({'email': 'test@test.com', 'password': 'pass'}), content_type='application/json')
            if res.status_code == 429:
                throttled = True
                data = res.json()
                assert data['success'] is False
                assert data['status_code'] == 429
                break
        assert throttled, "Auth endpoint should throttle after rate limit exceeded"
