package com.apismellifera.repository;

import com.apismellifera.entity.UserDevice;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserDeviceRepository extends MongoRepository<UserDevice, String> {
    UserDevice findUserDeviceById(String userId);


}
