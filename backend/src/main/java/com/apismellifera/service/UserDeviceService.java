package com.apismellifera.service;

import com.apismellifera.entity.Rol;
import com.apismellifera.entity.UserDevice;
import com.apismellifera.repository.UserDeviceRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserDeviceService {
    private static final Logger logger = LoggerFactory.getLogger(UserDeviceService.class);

    @Autowired
    private UserDeviceRepository userDeviceRepository;

    

    public boolean addUserDevice(UserDevice device) {
        if (device != null) {
            this.userDeviceRepository.save(device);
            return true;
        }
        return false;
    }

    public boolean deleteUserDevice(String rolId) {
        UserDevice userQuery = this.userDeviceRepository.findUserDeviceById(rolId);
        if (userQuery != null) {
            this.userDeviceRepository.deleteById(rolId);
            return true;
        }
        return false;
    }

    public UserDevice getUserDevice(String id) {
        return this.userDeviceRepository.findUserDeviceById(id);
    }

    public List<String> getAllIpsByUserId(String UserId) {
        UserDevice device = this.userDeviceRepository.findUserDeviceById(UserId);
        if (device == null) {
            return new ArrayList<>();
        }
        return device.getIpAddress();
    }

    public boolean updateUserDevice(UserDevice userDevice) {
        if (userDevice != null) {
            String idQuery = userDevice.getId();
            UserDevice userQuery = this.userDeviceRepository.findUserDeviceById(idQuery);
            if (userQuery != null) {
                this.userDeviceRepository.save(userDevice);
                return true;
            }

        }
        return false;
    }
}
