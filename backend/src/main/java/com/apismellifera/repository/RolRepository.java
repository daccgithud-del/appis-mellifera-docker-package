package com.apismellifera.repository;

import com.apismellifera.entity.Rol;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RolRepository extends MongoRepository<Rol, Long> {
    Rol findRolById(Long id);
}
