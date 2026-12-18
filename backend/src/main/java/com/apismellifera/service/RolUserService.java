package com.apismellifera.service;

import com.apismellifera.entity.RolUser;
import com.apismellifera.repository.RolUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class RolUserService {
    private static final Logger logger = LoggerFactory.getLogger(RolUserService.class);

    @Autowired
    private RolUserRepository rolRepository;

    

    public boolean addRolUser(RolUser rolUser) {
        if (rolUser != null) {
            this.rolRepository.save(rolUser);
            return true;
        }
        return false;
    }

    public boolean deleteRolUser(Long id) {
        RolUser userQuery = this.rolRepository.findRolUserById(id);
        if (userQuery != null) {
            this.rolRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public RolUser getRolUser(Long id) {
        return this.rolRepository.findRolUserById(id);
    }

    public boolean updateUser(RolUser rolUser) {
        if (rolUser != null) {
            Long idQuery = rolUser.getId();
            RolUser userQuery = this.rolRepository.findRolUserById(idQuery);
            if (userQuery != null) {
                this.rolRepository.save(rolUser);
                return true;
            }

        }
        return false;
    }
}
