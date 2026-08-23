# M-Fish Deployment Runbook

## 1. Rolling Back a Bad API Deployment (AWS ECS)

If a deployment to ECS Fargate breaks production, follow these steps to roll back to the last known good state.

### Using AWS CLI
1. List task definitions to find the previous active revision:
   ```bash
   aws ecs list-task-definitions --family-prefix mfish-backend --sort DESC
   ```
2. Update the ECS service to force a deployment with the previous revision (e.g., `:4` instead of `:5`):
   ```bash
   aws ecs update-service --cluster mfish-prod-cluster --service mfish-backend-service --task-definition mfish-backend:4
   ```
3. Wait for the new tasks to stabilize and the old ones to drain.

## 2. Rolling Back a Bad Database Migration

If a Django migration causes data corruption or breaks the API, you must reverse it **before** rolling back the application code (otherwise the old code might not boot if the schema changed).

1. Find the name of the previous migration you want to revert to:
   ```bash
   # Enter the running ECS task container
   aws ecs execute-command --cluster mfish-prod-cluster --task <task-id> --container backend --interactive --command "/bin/sh"
   
   # List migrations
   python manage.py showmigrations api
   ```
2. Revert the migration:
   ```bash
   # Revert to migration '0003_previous_migration'
   python manage.py migrate api 0003_previous_migration
   ```
3. Once the database is reverted, proceed with the ECS rollback as outlined in Section 1.

> [!WARNING]
> Rolling back migrations that drop columns will NOT recover the deleted data. Always take an RDS snapshot before applying major structural schema changes.
