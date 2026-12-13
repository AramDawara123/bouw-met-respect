# Security architecture
- Admin authorization uses server-validated sessions and protected `user_roles` through `verify_admin_access`; email addresses and user metadata never grant privileges.
- Login never creates accounts or resets passwords; administrative password-reset endpoints must not be publicly callable.