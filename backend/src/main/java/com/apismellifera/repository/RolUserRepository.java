package com.apismellifera.repository;

import com.apismellifera.entity.RolUser;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RolUserRepository extends MongoRepository<RolUser, Long> {
    RolUser findRolUserById(Long id);
}
