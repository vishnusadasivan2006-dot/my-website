insert into "User" (id,email,"passwordHash",role,"isEmailVerified","failedLoginAttempts","createdAt","updatedAt")
values
('00000000-0000-0000-0000-000000000001','owner@eaglespark.com','$argon2id$v=19$m=65536,t=3,p=4$demo$demo','owner',true,0,now(),now()),
('00000000-0000-0000-0000-000000000002','admin@eaglespark.com','$argon2id$v=19$m=65536,t=3,p=4$demo$demo','admin',true,0,now(),now()),
('00000000-0000-0000-0000-000000000003','customer@eaglespark.com','$argon2id$v=19$m=65536,t=3,p=4$demo$demo','customer',true,0,now(),now());
